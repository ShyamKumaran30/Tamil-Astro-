import { formatNakshatra, formatRashi } from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import {
  buildReadingMessages,
  getAstroDisclaimer,
} from "@/lib/astro/readingPrompt";
import type { TransitAlert } from "@/lib/astro/transitRules";
import type { ChartPayload } from "@/lib/astro/types";

export interface DeliveredReading {
  source: "llm" | "fallback";
  locale: AstroLocale;
  headline: string;
  summary: string;
  goodTimeNarrative: string;
  cautionaryNarrative: string;
  actionChecklist: string[];
  avoidChecklist: string[];
  windowNotes: string[];
  disclaimer: string;
  alerts: TransitAlert[];
}

export function renderDeterministicFallback(
  chart: ChartPayload,
  alerts: TransitAlert[],
  currentCity: string,
  locale: AstroLocale
): DeliveredReading {
  const rashiLabel = formatRashi(chart.core.rashi.name, locale);
  const lagnaLabel = formatRashi(chart.core.lagna.rashi, locale);
  const nakshatraLabel = formatNakshatra(chart.core.nakshatra.name, locale);
  const primaryAlert = alerts[0];

  const isExact = chart.meta.timePrecision === "exact";
  const precisionNote = isExact
    ? ""
    : locale === "ta"
      ? " (பிறப்பு நேரம் தோராயமானது என்பதால் லக்னப் பலன்கள் மாறுபடலாம்.)"
      : " (Birth time is marked non-exact, so Lagna/house cues are tentative.)";

  const headline = primaryAlert
    ? locale === "ta"
      ? `${primaryAlert.titleTa} · ${rashiLabel}`
      : `${primaryAlert.titleEn} · ${rashiLabel}`
    : locale === "ta"
      ? `சீரான கோச்சார நாள் · ${rashiLabel}`
      : `Steady Transit Day · ${rashiLabel}`;

  const summary = primaryAlert
    ? locale === "ta"
      ? `${primaryAlert.factTa} ${nakshatraLabel} (பாதம் ${chart.core.nakshatra.pada}) மற்றும் ${lagnaLabel} லக்னத்தின் அடிப்படையில் ${currentCity} நகரத்திற்கான இன்றைய கணிப்பு.${precisionNote}`
      : `${primaryAlert.factEn} Anchored to ${nakshatraLabel} (Pada ${chart.core.nakshatra.pada}) and ${lagnaLabel} Lagna in ${currentCity}.${precisionNote}`
    : locale === "ta"
      ? `${rashiLabel} சந்திர ராசிக்கு சனி அல்லது ராகு அச்சு எச்சரிக்கைகள் எதுவும் தற்போது இல்லை. ${lagnaLabel} லக்னத்தின் முக்கியப் பணிகளில் கவனம் செலுத்தலாம்.${precisionNote}`
      : `No major Shani (Sade Sati/Ashtama/Kantaka) or Rahu–Moon axis alert is active from ${rashiLabel}. Focus on ${lagnaLabel} priorities in ${currentCity}.${precisionNote}`;

  const goodTimeNarrative =
    locale === "ta"
      ? "சுப ஓரை மற்றும் அபிஜித் முகூர்த்த நேரங்களில் புதிய முயற்சிகள், ஒப்பந்தங்கள், கல்வி மற்றும் முக்கியப் பேச்சுவார்த்தைகளைத் தொடங்குவது நன்மை தரும்."
      : "When cosmic tides align during Abhijit and Amrita Kaal, act with clarity, humility, and steady discipline on your most meaningful priorities.";

  const cautionaryNarrative =
    locale === "ta"
      ? "ராகு காலம், எமகண்டம் மற்றும் துர்முகூர்த்த நேரங்களில் அவசர முதலீடுகள், புதிய ஒப்பந்தங்கள் மற்றும் உணர்ச்சிப்பூர்வமான விவாதங்களைத் தவிர்த்து திட்டமிடலில் கவனம் செலுத்துங்கள்."
      : "Cautionary windows are cosmic pauses to reflect, verify facts, and preserve energy rather than rushing commitments or reactive conversations.";

  const actionChecklist =
    alerts.length > 0
      ? alerts.flatMap((a) => (locale === "ta" ? a.actionsTa : a.actionsEn))
      : locale === "ta"
        ? [
            "சுப நேரத்தில் முக்கியமான திட்டமிட்ட பணிகளைச் செயல்படுத்தவும்.",
            "வாக்குறுதிகள் மற்றும் தொடர் பணிகளை எழுத்துப்பூர்வமாகப் பராமரிக்கவும்.",
          ]
        : [
            "Execute your highest-priority planned task during an auspicious window.",
            "Keep written notes on commitments and follow-ups.",
          ];

  const avoidChecklist =
    alerts.length > 0
      ? alerts.flatMap((a) => (locale === "ta" ? a.avoidTa : a.avoidEn))
      : locale === "ta"
        ? ["உறுதிப்படுத்தப்படாத தகவல்கள் அல்லது அவசர மாற்றங்களைத் தவிர்க்கவும்."]
        : ["Unverified rumors or rushed scope changes."];

  const windowNotes = chart.panchang.windows.map((w) =>
    locale === "ta"
      ? `${w.labelTa}: ${w.startLocal} – ${w.endLocal}`
      : `${w.label} (${w.kind}): ${w.startLocal} – ${w.endLocal}`
  );

  return {
    source: "fallback",
    locale,
    headline,
    summary,
    goodTimeNarrative,
    cautionaryNarrative,
    actionChecklist: Array.from(new Set(actionChecklist)),
    avoidChecklist: Array.from(new Set(avoidChecklist)),
    windowNotes,
    disclaimer: getAstroDisclaimer(locale),
    alerts,
  };
}

export async function deliverReading(params: {
  chart: ChartPayload;
  alerts: TransitAlert[];
  currentCity: string;
  locale: AstroLocale;
  callLlm?: (
    systemPrompt: string,
    userPrompt: string
  ) => Promise<Partial<DeliveredReading>>;
}): Promise<DeliveredReading> {
  const fallback = renderDeterministicFallback(
    params.chart,
    params.alerts,
    params.currentCity,
    params.locale
  );

  if (!params.callLlm) {
    return fallback;
  }

  const { systemPrompt, userPrompt } = buildReadingMessages({
    chart: params.chart,
    alerts: params.alerts,
    locale: params.locale,
    currentCity: params.currentCity,
  });

  try {
    const partial = await params.callLlm(systemPrompt, userPrompt);
    return {
      ...fallback,
      source: "llm",
      headline: partial.headline?.trim() || fallback.headline,
      summary: partial.summary?.trim() || fallback.summary,
      goodTimeNarrative:
        partial.goodTimeNarrative?.trim() || fallback.goodTimeNarrative,
      cautionaryNarrative:
        partial.cautionaryNarrative?.trim() || fallback.cautionaryNarrative,
      actionChecklist: partial.actionChecklist?.length
        ? partial.actionChecklist
        : fallback.actionChecklist,
      avoidChecklist: partial.avoidChecklist?.length
        ? partial.avoidChecklist
        : fallback.avoidChecklist,
    };
  } catch {
    return fallback;
  }
}
