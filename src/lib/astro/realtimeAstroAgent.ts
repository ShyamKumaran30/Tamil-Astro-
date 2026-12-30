import { formatGraha, formatRashi } from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import { evaluateMarriageIndicators } from "@/lib/astro/marriageRules";
import { evaluateTransitAlerts } from "@/lib/astro/transitRules";
import type { ChartPayload, MuhurtaWindow } from "@/lib/astro/types";
import { getLocalDateInTimezone } from "@/lib/astro/dateUtils";

export function findCurrentMuhurtaWindow(
  windows: MuhurtaWindow[],
  timeZone: string,
  now = new Date()
): MuhurtaWindow | null {
  const hhmm = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);

  return (
    windows.find((w) => w.startLocal <= hhmm && hhmm <= w.endLocal) ?? null
  );
}

export function buildRealtimeAstroContext(params: {
  chart: ChartPayload;
  country: string;
  place: string;
  timezone: string;
  locale: AstroLocale;
  question: string;
  focusGraha?: string;
  now?: Date;
}) {
  const now = params.now ?? new Date();
  const readingDateLocal = getLocalDateInTimezone(params.timezone, now);
  const localTimeHHMM = new Intl.DateTimeFormat("en-GB", {
    timeZone: params.timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);

  const alerts = evaluateTransitAlerts(params.chart);
  const marriage = evaluateMarriageIndicators(params.chart);
  const activeWindow = findCurrentMuhurtaWindow(
    params.chart.panchang?.windows ?? [],
    params.timezone,
    now
  );

  const cleanPlace = params.place.trim();
  const cleanCountry = params.country.trim();
  const locationText = cleanPlace.toLowerCase().endsWith(cleanCountry.toLowerCase())
    ? cleanPlace
    : `${cleanPlace}, ${cleanCountry}`;

  const verifiedFacts =
    params.locale === "ta"
      ? [
          `இடம்: ${locationText} (${params.timezone})`,
          `தேதி & நேரம்: ${readingDateLocal} · ${localTimeHHMM}`,
          `ராசி: ${formatRashi(params.chart.core.rashi.name, "ta")} · பாதம் ${params.chart.core.nakshatra.pada}`,
          `லக்னம்: ${formatRashi(params.chart.core.lagna.rashi, "ta")}`,
          `7-ம் வீடு / அதிபதி: ${formatRashi(marriage.seventhHouseRashi, "ta")} / ${formatGraha(marriage.seventhLord, "ta")}`,
          ...alerts.map((a) => a.factTa),
        ]
      : [
          `Location: ${locationText} (${params.timezone})`,
          `Local Date & Time: ${readingDateLocal} · ${localTimeHHMM}`,
          `Rashi: ${formatRashi(params.chart.core.rashi.name, "en")} (${params.chart.core.nakshatra.name} Pada ${params.chart.core.nakshatra.pada})`,
          `Lagna: ${formatRashi(params.chart.core.lagna.rashi, "en")}`,
          `7th House / Lord: ${formatRashi(marriage.seventhHouseRashi, "en")} / ${formatGraha(marriage.seventhLord, "en")}`,
          ...alerts.map((a) => a.factEn),
        ];

  return {
    readingDateLocal,
    localTimeHHMM,
    alerts,
    marriage,
    activeWindow,
    verifiedFacts,
    promptContext: {
      question: params.question,
      focusGraha: params.focusGraha ?? null,
      location: {
        country: params.country,
        place: params.place,
        timezone: params.timezone,
        readingDateLocal,
        localTimeHHMM,
      },
      meta: {
        ayanamsa: params.chart.meta.ayanamsa,
        nodeType: params.chart.meta.nodeType,
        timePrecision: params.chart.meta.timePrecision,
      },
      core: params.chart.core,
      activeMahadasha: params.chart.dashas.find((d) => d.isActive) ?? params.chart.dashas[0] ?? null,
      sadeSatiStatus: params.chart.transits?.sadeSatiStatus ?? "unknown",
      activeWindow,
      alerts,
      marriage,
      panchangWindows: params.chart.panchang?.windows ?? [],
    },
  };
}
