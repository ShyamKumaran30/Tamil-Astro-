import { NextResponse } from "next/server";
import {
  checkExplainRateLimit,
  sanitizeExplainResults,
} from "@/lib/astro/explainGuard";

const SYSTEM_RULES = [
  "Explain a marriage porutham result simply and respectfully.",
  "Use only the given results; never change or recalculate them.",
  "Do not predict divorce, death, illness or childlessness.",
  "Do not tell the couple whether to marry.",
  "Say this is traditional guidance only.",
].join(" ");

async function runWorkersAi(
  results: Array<{ name: string; match: boolean }>,
  language: "Tamil" | "English"
): Promise<string> {
  // Dynamically resolve Cloudflare context so local Node builds/tests work cleanly without @opennextjs/cloudflare installed.
  const modName = "@opennextjs/cloudflare";
  const cfMod = (await import(/* webpackIgnore: true */ modName)) as {
    getCloudflareContext?: () => {
      env?: {
        AI?: {
          run: (
            model: string,
            input: unknown
          ) => Promise<Record<string, unknown>>;
        };
      };
    };
  };

  if (typeof cfMod?.getCloudflareContext !== "function") {
    throw new Error("Cloudflare Workers AI context unavailable");
  }

  const { env } = cfMod.getCloudflareContext();
  if (!env?.AI) {
    throw new Error("AI binding missing on Worker");
  }

  const out = await env.AI.run("@cf/google/gemma-4-26b-a4b-it", {
    messages: [
      { role: "system", content: `${SYSTEM_RULES}\nReply in ${language}.` },
      { role: "user", content: JSON.stringify(results) },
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

  if (!text.trim()) {
    throw new Error("Empty reply from Workers AI");
  }
  return text.trim();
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
            "Too many AI explanation requests. Please wait a few minutes and try again.",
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

    // Strictly keep ONLY canonical porutham names + boolean match (zero personal details!)
    const results = sanitizeExplainResults(body.results);
    if (!results.length) {
      return NextResponse.json({ error: "No results" }, { status: 400 });
    }

    const language: "Tamil" | "English" =
      body.lang === "ta" ? "Tamil" : "English";

    const text = await runWorkersAi(results, language);
    return NextResponse.json({ text, aiGenerated: true });
  } catch {
    return NextResponse.json(
      { error: "AI explanation unavailable" },
      { status: 503 }
    );
  }
}
