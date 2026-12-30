import { NextResponse } from "next/server";
import {
  deliverReading,
  type DeliveredReading,
} from "@/lib/astro/deliverReading";
import { evaluateTransitAlerts } from "@/lib/astro/transitRules";
import type { ChartPayload } from "@/lib/astro/types";
import {
  getCachedDailyReading,
  getLatestChartSnapshotByHash,
  saveDailyReading,
} from "@/lib/db";
import {
  buildReadingHash,
  dailyReadingRequestSchema,
  normalizeCityBucket,
} from "@/lib/validation/dailyReading";
import { getServerEnv } from "@/lib/cloudflareEnv";

export const dynamic = "force-dynamic";

const PROMPT_VERSION = "grounded-v2";

async function callGeminiReading(
  systemPrompt: string,
  userPrompt: string
): Promise<Partial<DeliveredReading>> {
  const apiKey = getServerEnv("GEMINI_API_KEY");
  if (!apiKey) throw new Error("GEMINI_API_KEY unset");

  const model = getServerEnv("GEMINI_MODEL") ?? "gemini-2.5-flash";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(6500),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              headline: { type: "STRING" },
              summary: { type: "STRING" },
              goodTimeNarrative: { type: "STRING" },
              cautionaryNarrative: { type: "STRING" },
              actionChecklist: { type: "ARRAY", items: { type: "STRING" } },
              avoidChecklist: { type: "ARRAY", items: { type: "STRING" } },
            },
            required: [
              "headline",
              "summary",
              "goodTimeNarrative",
              "cautionaryNarrative",
              "actionChecklist",
              "avoidChecklist",
            ],
          },
        },
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
  return JSON.parse(raw) as Partial<DeliveredReading>;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = dailyReadingRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid reading request", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { chartHash, readingDateLocal, country, place, locale, forceRefresh } =
    parsed.data;
  const currentCity = `${place}, ${country}`;
  const readingHash = buildReadingHash({
    chartHash,
    readingDateLocal,
    country,
    place,
    locale,
    promptVersion: PROMPT_VERSION,
  });

  try {
    if (!forceRefresh) {
      const cached = await getCachedDailyReading(readingHash);
      if (cached) {
        return NextResponse.json({
          cached: true,
          readingHash,
          reading: cached as DeliveredReading,
        });
      }
    }

    const snapshot = await getLatestChartSnapshotByHash(chartHash);
    if (!snapshot?.payload) {
      return NextResponse.json(
        { error: "Chart snapshot not found. Run /api/chart/preview first." },
        { status: 404 }
      );
    }

    const chart = snapshot.payload as ChartPayload;
    const alerts = evaluateTransitAlerts(chart);

    const geminiKey = getServerEnv("GEMINI_API_KEY");
    const reading = await deliverReading({
      chart,
      alerts,
      currentCity,
      locale,
      callLlm: geminiKey
        ? async (sys, usr) => callGeminiReading(sys, usr)
        : undefined,
    });

    const cityBucket = normalizeCityBucket(country, place);
    const modelName =
      reading.source === "llm"
        ? getServerEnv("GEMINI_MODEL") ?? "gemini-2.5-flash"
        : "deterministic-fallback";

    await saveDailyReading({
      snapshotId: snapshot.id,
      chartHash,
      cityBucket,
      locale,
      promptVersion: PROMPT_VERSION,
      readingHash,
      readingDateLocal,
      muhurtaWindows: chart.panchang?.windows ?? [],
      goodTimeMessage: reading.actionChecklist.join(" | "),
      cautionaryMessage: reading.avoidChecklist.join(" | "),
      modelName,
      payload: reading,
    });

    return NextResponse.json({
      cached: false,
      readingHash,
      reading,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to deliver reading";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
