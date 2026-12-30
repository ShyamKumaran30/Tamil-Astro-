import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { renderDeterministicFallback } from "@/lib/astro/deliverReading";
import { formatGraha, formatRashi } from "@/lib/astro/i18n";
import { buildRealtimeAstroContext } from "@/lib/astro/realtimeAstroAgent";
import { getAstroDisclaimer } from "@/lib/astro/readingPrompt";
import type { ChartPayload } from "@/lib/astro/types";
import {
  getCachedAssistantQuery,
  getLatestChartSnapshotByHash,
  saveAssistantQuery,
} from "@/lib/db";
import { normalizeCityBucket } from "@/lib/validation/dailyReading";
import { getServerEnv } from "@/lib/cloudflareEnv";

export const dynamic = "force-dynamic";

const assistantRequestSchema = z.object({
  chartHash: z.string().trim().min(16).max(128),
  question: z.string().trim().min(2).max(500),
  locale: z.enum(["en", "ta"]).default("en"),
  country: z.string().trim().min(2).max(100),
  place: z.string().trim().min(2).max(120),
  timezone: z.string().trim().min(2).max(80),
  focusGraha: z.string().trim().optional(),
  forceRefresh: z.boolean().default(false),
});

export interface AssistantResponse {
  source: "gemini" | "fallback";
  cached?: boolean;
  headline: string;
  directAnswer: string;
  verifiedFacts: string[];
  actionChecklist: string[];
  avoidChecklist: string[];
  disclaimer: string;
  readingDateLocal: string;
  localTimeHHMM?: string;
}

const GEMINI_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    headline: { type: "STRING" },
    directAnswer: { type: "STRING" },
    actionChecklist: { type: "ARRAY", items: { type: "STRING" } },
    avoidChecklist: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: ["headline", "directAnswer", "actionChecklist", "avoidChecklist"],
};

function hashKey(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function buildSmartFallbackAnswer(params: {
  question: string;
  locale: "en" | "ta";
  chart: ChartPayload;
  locationLabel: string;
  ctx: ReturnType<typeof buildRealtimeAstroContext>;
}): {
  headline: string;
  directAnswer: string;
  actionChecklist: string[];
  avoidChecklist: string[];
} {
  const { question, locale, chart, locationLabel, ctx } = params;
  const q = question.toLowerCase();
  const baseReading = renderDeterministicFallback(
    chart,
    ctx.alerts,
    locationLabel,
    locale
  );

  // Marriage / age / 7th house / partner question
  if (
    q.includes("marriage") ||
    q.includes("marry") ||
    q.includes("age") ||
    q.includes("partner") ||
    q.includes("wedding") ||
    q.includes("7th") ||
    q.includes("porutham") ||
    q.includes("திருமண") ||
    q.includes("வயது") ||
    q.includes("துணை") ||
    q.includes("பொருத்தம்") ||
    q.includes("7-ம்")
  ) {
    const m = ctx.marriage;
    const partnerList = m.candidatePartnerRashis
      .map((r) => formatRashi(r.rashi, locale))
      .join(", ");
    const lordPlace = m.seventhLordPlacement
      ? `${formatRashi(m.seventhLordPlacement.rashi, locale)} (H${m.seventhLordPlacement.house})`
      : "—";

    return locale === "ta"
      ? {
          headline: `திருமண வயது (${m.likelyAgeRangeTa}) & 7-ம் வீடு`,
          directAnswer: `முதன்மை திருமண வயது வாய்ப்பு: ${m.likelyAgeRangeTa} (${m.timingCategoryLabelTa}). தற்போது வயது: ${m.currentAgeTextTa}. 7-ம் வீடு ${formatRashi(m.seventhHouseRashi, "ta")} (அதிபதி: ${formatGraha(m.seventhLord, "ta")} — ${lordPlace}). நவாம்சம் (D9) 7-ம் வீடு: ${formatRashi(m.d9SeventhRashi, "ta")}. பொருத்த ராசித் தன்மைகள்: ${partnerList}. ரஜ்ஜு: ${m.poruthamSelf.rajjuTa}, கணம்: ${m.poruthamSelf.ganaTa}, நாடி: ${m.poruthamSelf.nadiTa}. (இவை பாரம்பரிய வழிகாட்டுதல்கள் மட்டுமே; உறுதியான தேதி அல்ல.)`,
          actionChecklist: [
            "சுக்கிரன், குரு அல்லது 7-ம் அதிபதி புக்தி & குரு–சனி இரட்டைப் பெயர்ச்சி காலங்களில் சுபப் பேச்சுவார்த்தைகளை மேற்கொள்ளவும்.",
            "இரு ஜாதகங்களின் நவாம்சம் (D9), ரஜ்ஜு, நாடி மற்றும் கணப் பொருத்தத்தை முழுமையாகப் பார்க்கவும்.",
          ],
          avoidChecklist: [
            "பிறப்பு நேரம் தோராயமானதாக இருந்தால் ±15/±30 நிமிட திருத்தம் செய்யாமல் முடிவுக்கு வர வேண்டாம்.",
          ],
        }
      : {
          headline: `Marriage Age (${m.likelyAgeRangeEn}) & 7th House`,
          directAnswer: `Indicative marriage age window: ${m.likelyAgeRangeEn} (${m.timingCategoryLabelEn}). Current age: ${m.currentAgeTextEn}. Your 7th house falls in ${formatRashi(m.seventhHouseRashi, "en")} ruled by ${formatGraha(m.seventhLord, "en")} (${lordPlace}). Navamsha (D9) 7th house is ${formatRashi(m.d9SeventhRashi, "en")}. Candidate partner Rashi traits: ${partnerList}. Porutham profile — Rajju: ${m.poruthamSelf.rajjuEn}, Gana: ${m.poruthamSelf.ganaEn}, Nadi: ${m.poruthamSelf.nadiEn}. (Traditional compatibility & timing guidance — not a guaranteed wedding date.)`,
          actionChecklist: [
            "Review Prime Antardasha + Guru–Shani Double Transit windows for marriage discussions.",
            "Verify full 10 Porutham (especially Rajju & Nadi) and Navamsha (D9) alignment.",
          ],
          avoidChecklist: [
            "Treating single indicators as fixed dates without checking birth-time precision (±15m/±30m).",
          ],
        };
  }

  // Muhurta / good time question
  if (
    q.includes("muhurta") ||
    q.includes("shubha") ||
    q.includes("window") ||
    q.includes("good time") ||
    q.includes("சுப") ||
    q.includes("முகூர்த்தம்")
  ) {
    const shubha = chart.panchang.windows.filter((w) => w.kind === "shubha");
    const activeWinText = ctx.activeWindow
      ? locale === "ta"
        ? `தற்போதைய நேரம் (${ctx.localTimeHHMM}): ${ctx.activeWindow.labelTa} (${ctx.activeWindow.startLocal}–${ctx.activeWindow.endLocal}). `
        : `Right now (${ctx.localTimeHHMM}): ${ctx.activeWindow.label} (${ctx.activeWindow.startLocal}–${ctx.activeWindow.endLocal}). `
      : "";

    return locale === "ta"
      ? {
          headline: `இன்றைய சுப முகூர்த்த நேரங்கள் (${ctx.readingDateLocal})`,
          directAnswer: `${activeWinText}இன்றைய சிறந்த சுப நேரங்கள்: ${shubha.map((w) => `${w.labelTa} (${w.startLocal}–${w.endLocal})`).join(" · ")}.`,
          actionChecklist: baseReading.actionChecklist,
          avoidChecklist: baseReading.avoidChecklist,
        }
      : {
          headline: `Today's Shubha Windows (${ctx.readingDateLocal})`,
          directAnswer: `${activeWinText}Best auspicious windows for ${locationLabel}: ${shubha.map((w) => `${w.label} (${w.startLocal}–${w.endLocal})`).join(" · ")}.`,
          actionChecklist: baseReading.actionChecklist,
          avoidChecklist: baseReading.avoidChecklist,
        };
  }

  return {
    headline: baseReading.headline,
    directAnswer: baseReading.summary,
    actionChecklist: baseReading.actionChecklist,
    avoidChecklist: baseReading.avoidChecklist,
  };
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = assistantRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid assistant request", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const {
    chartHash,
    question,
    locale,
    country,
    place,
    timezone,
    focusGraha,
    forceRefresh,
  } = parsed.data;

  try {
    const snap = await getLatestChartSnapshotByHash(chartHash);
    const chart = snap?.payload as ChartPayload | undefined;
    if (!chart) {
      return NextResponse.json(
        { error: "Chart snapshot not found. Generate the chart first." },
        { status: 404 }
      );
    }

    const ctx = buildRealtimeAstroContext({
      chart,
      country,
      place,
      timezone,
      locale,
      question,
      focusGraha,
    });

    const cityBucket = normalizeCityBucket(country, place);
    const cacheKey = hashKey(
      [
        chartHash,
        question.trim().toLowerCase(),
        ctx.readingDateLocal,
        cityBucket,
        locale,
        focusGraha ?? "",
      ].join("|")
    );

    if (!forceRefresh) {
      const cached = await getCachedAssistantQuery(cacheKey);
      if (cached) {
        return NextResponse.json({
          ...(cached as AssistantResponse),
          cached: true,
        });
      }
    }

    const locationLabel = place
      .trim()
      .toLowerCase()
      .endsWith(country.trim().toLowerCase())
      ? place.trim()
      : `${place.trim()}, ${country.trim()}`;
    const disclaimer = getAstroDisclaimer(locale);
    const smartFallback = buildSmartFallbackAnswer({
      question,
      locale,
      chart,
      locationLabel,
      ctx,
    });

    const fallbackPayload: AssistantResponse = {
      source: "fallback",
      cached: false,
      headline: smartFallback.headline,
      directAnswer: smartFallback.directAnswer,
      verifiedFacts: ctx.verifiedFacts,
      actionChecklist: smartFallback.actionChecklist,
      avoidChecklist: smartFallback.avoidChecklist,
      disclaimer,
      readingDateLocal: ctx.readingDateLocal,
      localTimeHHMM: ctx.localTimeHHMM,
    };

    const geminiKey = getServerEnv("GEMINI_API_KEY");
    if (!geminiKey) {
      return NextResponse.json(fallbackPayload);
    }

    const model = getServerEnv("GEMINI_MODEL") ?? "gemini-2.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      geminiKey
    )}`;

    const systemInstruction = [
      "You are a precise, analytical Vedic astrology assistant.",
      `Respond strictly in ${locale === "ta" ? "Tamil (தமிழ்)" : "English"}. Do not switch languages.`,
      "Use ONLY the verified facts in the JSON context. Never invent planets, degrees, Dashas, Rashis, or Sade Sati phases.",
      "Frame marriage timing and candidate partner Rashis strictly as traditional compatibility indications—never guaranteed wedding dates or biological-gender claims.",
      "If meta.timePrecision is not 'exact', clearly note that Lagna- and 7th-house cues are sensitive to birth time.",
    ].join("\n");

    try {
      const apiRes = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [
            { role: "user", parts: [{ text: JSON.stringify(ctx.promptContext) }] },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
            responseSchema: GEMINI_RESPONSE_SCHEMA,
          },
        }),
      });

      if (!apiRes.ok) {
        return NextResponse.json(fallbackPayload);
      }

      const data = await apiRes.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        return NextResponse.json(fallbackPayload);
      }

      const parsedJson = JSON.parse(rawText) as Partial<AssistantResponse>;
      const finalPayload: AssistantResponse = {
        source: "gemini",
        cached: false,
        headline: parsedJson.headline?.trim() || fallbackPayload.headline,
        directAnswer:
          parsedJson.directAnswer?.trim() || fallbackPayload.directAnswer,
        verifiedFacts: ctx.verifiedFacts,
        actionChecklist: parsedJson.actionChecklist?.length
          ? parsedJson.actionChecklist
          : fallbackPayload.actionChecklist,
        avoidChecklist: parsedJson.avoidChecklist?.length
          ? parsedJson.avoidChecklist
          : fallbackPayload.avoidChecklist,
        disclaimer,
        readingDateLocal: ctx.readingDateLocal,
        localTimeHHMM: ctx.localTimeHHMM,
      };

      await saveAssistantQuery({
        cacheKey,
        chartHash,
        readingDateLocal: ctx.readingDateLocal,
        cityBucket,
        locale,
        focusGraha,
        questionText: question,
        responseJson: finalPayload,
        modelName: model,
      });

      return NextResponse.json(finalPayload);
    } catch {
      return NextResponse.json(fallbackPayload);
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Assistant request failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
