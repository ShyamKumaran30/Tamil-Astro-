import { NextResponse } from "next/server";
import {
  checkExplainRateLimit,
  sanitizeExplainPerson,
  sanitizeExplainResults,
} from "@/lib/astro/explainGuard";
import { buildDeepPoruthamAnalysis } from "@/lib/astro/poruthamDeepAnalysis";
import { getCloudflareAiBinding, getServerEnv } from "@/lib/cloudflareEnv";

export const dynamic = "force-dynamic";

const SYSTEM_RULES = [
  "You are a respectful, clear Vedic astrology explainer.",
  "Use ONLY the calculated values provided — never invent planets, degrees, Dashas, or change any Porutham verdict.",
  "Clearly explain: (1) why the overall match is strong, balanced, or needs review, (2) which areas work well together, (3) which areas need patience/closer chart review, and (4) which key planets (Moon, Rasi lords, Nakshatra lords, Venus, Jupiter) matter most.",
  "Never predict divorce, death, illness, or childlessness. Never tell the couple whether to marry. Avoid fear-based tone.",
  "End with a short note that this is traditional guidance only.",
].join(" ");

async function tryGenerateAiNarrative(params: {
  language: "Tamil" | "English";
  payload: Record<string, unknown>;
}): Promise<{ text: string; provider: "workers-ai" | "gemini" } | null> {
  const userJson = JSON.stringify(params.payload);

  // 1. Try Cloudflare Workers AI binding if attached
  const ai = getCloudflareAiBinding();
  if (ai) {
    try {
      const out = await ai.run("@cf/google/gemma-4-26b-a4b-it", {
        messages: [
          {
            role: "system",
            content: `${SYSTEM_RULES}\nReply strictly in ${params.language}. Use short clear headings/bullets.`,
          },
          { role: "user", content: userJson },
        ],
        max_tokens: 1500,
      });
      const choices = out?.choices as
        | Array<{ message?: { content?: string } }>
        | undefined;
      const text =
        (typeof out?.response === "string" && out.response) ||
        choices?.[0]?.message?.content ||
        "";
      if (text.trim()) {
        return { text: text.trim(), provider: "workers-ai" };
      }
    } catch {
      // Fall through cleanly to Gemini or structured calculated analysis
    }
  }

  // 2. Try Gemini API if server secret GEMINI_API_KEY is configured
  const geminiKey = getServerEnv("GEMINI_API_KEY");
  if (geminiKey) {
    try {
      const model = getServerEnv("GEMINI_MODEL") ?? "gemini-2.5-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text: `${SYSTEM_RULES}\nReply strictly in ${params.language}.`,
                },
              ],
            },
            contents: [{ role: "user", parts: [{ text: userJson }] }],
            generationConfig: { temperature: 0.25 },
          }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return { text, provider: "gemini" };
        }
      }
    } catch {
      // Fall through cleanly to structured calculated analysis
    }
  }

  return null;
}

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("cf-connecting-ip") ??
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "local-visitor";

    if (!checkExplainRateLimit(ip)) {
      return NextResponse.json(
        {
          error:
            "Too many explanation requests. Please wait a few minutes and try again.",
        },
        { status: 429 }
      );
    }

    const body = (await req.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!body) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    // Strictly keep ONLY canonical calculated values — zero names, DOB, time, or place!
    const results = sanitizeExplainResults(body.results);
    if (!results.length) {
      return NextResponse.json({ error: "No results" }, { status: 400 });
    }

    const locale: "en" | "ta" = body.lang === "ta" ? "ta" : "en";
    const language: "Tamil" | "English" = locale === "ta" ? "Tamil" : "English";

    const bride = sanitizeExplainPerson(body.bride);
    const groom = sanitizeExplainPerson(body.groom);
    const maximumScore =
      typeof body.maximumScore === "number" && body.maximumScore > 0
        ? body.maximumScore
        : 10;
    const score =
      typeof body.score === "number" && Number.isFinite(body.score)
        ? body.score
        : results.filter((r) => r.match).length;

    const analysis = buildDeepPoruthamAnalysis({
      locale,
      score,
      maximumScore,
      results,
      bride,
      groom,
    });

    const aiNarrative = await tryGenerateAiNarrative({
      language,
      payload: {
        score,
        maximumScore,
        results,
        bride: bride ?? null,
        groom: groom ?? null,
        keyPlanets: analysis.keyPlanets.map((p) => ({
          planet: p.planet,
          role: p.role,
          impact: p.impact,
        })),
      },
    });

    return NextResponse.json({
      source: aiNarrative ? aiNarrative.provider : "calculated-analysis",
      aiGenerated: Boolean(aiNarrative),
      text: aiNarrative ? aiNarrative.text : null,
      analysis,
    });
  } catch {
    return NextResponse.json(
      { error: "Explanation unavailable right now" },
      { status: 503 }
    );
  }
}
