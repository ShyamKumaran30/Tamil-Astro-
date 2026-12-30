import type { AstroLocale } from "@/lib/astro/locale";
import type { TransitAlert } from "@/lib/astro/transitRules";
import type { ChartPayload } from "@/lib/astro/types";

export function getAstroDisclaimer(locale: AstroLocale): string {
  return locale === "ta"
    ? "சிந்தனை மற்றும் திட்டமிடலுக்கான பாரம்பரிய ஜோதிட வழிகாட்டுதல்; இது மருத்துவ, சட்ட அல்லது நிதி ஆலோசனை அல்ல."
    : "Traditional astrological guidance for reflection and planning; not medical, legal, or financial advice.";
}

export interface GroundedReadingInput {
  chart: ChartPayload;
  alerts: TransitAlert[];
  locale: AstroLocale;
  currentCity: string;
}

export function buildReadingMessages(input: GroundedReadingInput) {
  const activeMahadasha = input.chart.dashas.find((d) => d.isActive) ?? input.chart.dashas[0] ?? null;
  const shubhaWindows = input.chart.panchang.windows.filter(
    (w) => w.kind === "shubha"
  );
  const ashubhaWindows = input.chart.panchang.windows.filter(
    (w) => w.kind === "ashubha"
  );

  const langRule =
    input.locale === "ta"
      ? "5. Write strictly in Tamil (தமிழ்) using clear, respectful astrology terminology. Do not switch to other languages."
      : "5. Write strictly in English. Do not switch to other languages.";

  const systemPrompt = [
    "You are a grounded Vedic astrology editorial writer.",
    "STRICT RULES:",
    "1. Use ONLY the facts in the JSON payload. Never invent planets, degrees, Dashas, doshas, or 7.5 Shani phases.",
    "2. If alerts is empty, explicitly say no major Shani or Rahu Moon-axis transit alert is active.",
    "3. If timePrecision is not 'exact', include a brief note that Lagna- and house-specific cues are tentative.",
    "4. Frame predictions as tendencies and habits, never guarantees or medical/legal/financial advice.",
    langRule,
  ].join("\n");

  const userPayload = {
    location: input.currentCity,
    dateLocal: input.chart.panchang.dateLocal,
    meta: {
      ayanamsa: input.chart.meta.ayanamsa,
      nodeType: input.chart.meta.nodeType,
      timePrecision: input.chart.meta.timePrecision,
    },
    core: input.chart.core,
    sadeSatiStatus: input.chart.transits.sadeSatiStatus,
    activeMahadasha,
    alerts: input.alerts,
    panchang: {
      tithi: input.chart.panchang.tithi,
      yoga: input.chart.panchang.yoga,
      shubhaWindows,
      ashubhaWindows,
    },
  };

  return {
    systemPrompt,
    userPrompt: JSON.stringify(userPayload),
  };
}
