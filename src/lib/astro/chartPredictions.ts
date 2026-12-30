import {
  DIGNITY_LABELS,
  formatGraha,
  formatNakshatra,
  formatRashi,
  RASHI_META,
  RASHI_ORDER,
  type RashiKey,
} from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import { evaluateTransitAlerts } from "@/lib/astro/transitRules";
import type { ChartPayload, GrahaKey, PlanetPosition } from "@/lib/astro/types";

const RASHI_LORDS: Record<RashiKey, GrahaKey> = {
  Mesha: "mars",
  Vrishabha: "venus",
  Mithuna: "mercury",
  Karka: "moon",
  Simha: "sun",
  Kanya: "mercury",
  Tula: "venus",
  Vrishchika: "mars",
  Dhanus: "jupiter",
  Makara: "saturn",
  Kumbha: "saturn",
  Meena: "jupiter",
};

const BENEFICS = new Set<GrahaKey>(["jupiter", "venus", "mercury", "moon"]);

export interface DomainPrediction {
  id: "lagna" | "rashi" | "career" | "wealth" | "dasha";
  titleEn: string;
  titleTa: string;
  basisEn: string;
  basisTa: string;
  textEn: string;
  textTa: string;
}

function describeStrength(p: PlanetPosition | undefined, locale: AstroLocale): string {
  if (!p) return "";
  const dig = DIGNITY_LABELS[p.dignity][locale];
  const flags: string[] = [dig];
  if (p.isRetrograde && p.graha !== "rahu" && p.graha !== "ketu") {
    flags.push(locale === "ta" ? "வக்ரம்" : "Retrograde");
  }
  if (p.isCombust) {
    flags.push(locale === "ta" ? "அஸ்தங்கம்" : "Combust");
  }
  return flags.join(", ");
}

export function generateChartPredictions(
  chart: ChartPayload,
  locale: AstroLocale
): DomainPrediction[] {
  void locale;
  const lagna = chart.core.lagna.rashi;
  const lagnaIdx = RASHI_ORDER.indexOf(lagna);
  const lagnaLord = chart.core.lagna.lord;
  const lagnaLordObj = chart.planets.find((p) => p.graha === lagnaLord);
  const planetsIn1st = chart.planets.filter((p) => p.house === 1);

  const moonRashi = chart.core.rashi.name;
  const moonObj = chart.planets.find((p) => p.graha === "moon");

  const tenthRashi = RASHI_ORDER[(lagnaIdx + 9) % 12];
  const tenthLord = RASHI_LORDS[tenthRashi];
  const tenthLordObj = chart.planets.find((p) => p.graha === tenthLord);
  const planetsIn10th = chart.planets.filter((p) => p.house === 10);

  const secondRashi = RASHI_ORDER[(lagnaIdx + 1) % 12];
  const ninthRashi = RASHI_ORDER[(lagnaIdx + 8) % 12];
  const eleventhRashi = RASHI_ORDER[(lagnaIdx + 10) % 12];

  const secondLord = RASHI_LORDS[secondRashi];
  const ninthLord = RASHI_LORDS[ninthRashi];
  const eleventhLord = RASHI_LORDS[eleventhRashi];

  const secondLordObj = chart.planets.find((p) => p.graha === secondLord);
  const ninthLordObj = chart.planets.find((p) => p.graha === ninthLord);
  const eleventhLordObj = chart.planets.find((p) => p.graha === eleventhLord);
  const planetsIn2ndOr11th = chart.planets.filter(
    (p) => p.house === 2 || p.house === 11
  );

  const activeDasha = chart.dashas.find((d) => d.isActive) ?? chart.dashas[0];
  const activeAntar = activeDasha?.antardashas?.find((a) => a.isActive);
  const dashaPlanetObj = activeDasha
    ? chart.planets.find((p) => p.graha === activeDasha.lord)
    : undefined;
  const antarPlanetObj = activeAntar
    ? chart.planets.find((p) => p.graha === activeAntar.lord)
    : undefined;

  const alerts = evaluateTransitAlerts(chart);
  const lagnaMeta = RASHI_META[lagna];
  const moonMeta = RASHI_META[moonRashi];

  const firstHouseSummaryEn =
    planetsIn1st.length > 0
      ? ` Planets placed directly in your 1st house (${planetsIn1st.map((p) => formatGraha(p.graha, "en")).join(", ")}) amplify these personal traits.`
      : "";
  const firstHouseSummaryTa =
    planetsIn1st.length > 0
      ? ` உங்கள் 1-ம் வீட்டில் அமைந்துள்ள ${planetsIn1st.map((p) => formatGraha(p.graha, "ta")).join(", ")} இந்த ஆளுமைப் பண்புகளை மேலும் வலுப்படுத்துகிறது.`
      : "";

  const careerTextEn =
    planetsIn10th.length > 0
      ? `Your 10th house (${formatRashi(tenthRashi, "en")}) holds ${planetsIn10th.map((p) => `${formatGraha(p.graha, "en")} (${describeStrength(p, "en")})`).join(", ")}, giving direct visibility and hands-on authority in your profession.`
      : `Your 10th house (${formatRashi(tenthRashi, "en")}) is guided by ${formatGraha(tenthLord, "en")} in House ${tenthLordObj?.house ?? "—"} (${formatRashi(tenthLordObj?.rashi ?? tenthRashi, "en")}, ${describeStrength(tenthLordObj, "en")}), favoring steady mastery in ${tenthLordObj && BENEFICS.has(tenthLord) ? "advisory, creative, or analytical roles" : "structured, technical, or leadership responsibilities"}.`;

  const careerTextTa =
    planetsIn10th.length > 0
      ? `உங்கள் 10-ம் தொழில் ஸ்தானத்தில் (${formatRashi(tenthRashi, "ta")}) ${planetsIn10th.map((p) => `${formatGraha(p.graha, "ta")} (${describeStrength(p, "ta")})`).join(", ")} இருப்பதால் பணியில் தனித்துவமான பொறுப்பும் அங்கீகாரமும் கிடைக்கும்.`
      : `உங்கள் 10-ம் தொழில் ஸ்தானம் (${formatRashi(tenthRashi, "ta")}) அதிபதி ${formatGraha(tenthLord, "ta")} ${tenthLordObj?.house ?? "—"}-ம் வீட்டில் (${formatRashi(tenthLordObj?.rashi ?? tenthRashi, "ta")}, ${describeStrength(tenthLordObj, "ta")}) உள்ளதால் சீரான உழைப்பால் நிரந்தரப் பணி உயர்வு உண்டாகும்.`;

  const wealthPlanetNoteEn =
    planetsIn2ndOr11th.length > 0
      ? ` ${planetsIn2ndOr11th.map((p) => `${formatGraha(p.graha, "en")} in H${p.house}`).join(", ")} actively influences cash flow.`
      : "";
  const wealthPlanetNoteTa =
    planetsIn2ndOr11th.length > 0
      ? ` ${planetsIn2ndOr11th.map((p) => `${p.house}-ம் வீட்டில் ${formatGraha(p.graha, "ta")}`).join(", ")} வருமான ஓட்டத்தை இயக்குகிறது.`
      : "";

  const shaniAlert = alerts.find(
    (a) =>
      a.code === "SADE_SATI" ||
      a.code === "ASHTAMA_SHANI" ||
      a.code === "KANTAKA_SHANI"
  );
  const guruAlert = alerts.find((a) => a.code === "GURU_BLESSING");

  const transitNoteEn = [
    shaniAlert ? shaniAlert.titleEn : "No adverse Shani transit from Moon",
    guruAlert ? guruAlert.titleEn : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const transitNoteTa = [
    shaniAlert ? shaniAlert.titleTa : "சந்திரனுக்குச் சனி தோஷ சஞ்சாரம் இல்லை",
    guruAlert ? guruAlert.titleTa : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return [
    {
      id: "lagna",
      titleEn: "Lagna (Ascendant) & Life Path",
      titleTa: "லக்னம் & வாழ்க்கைப் பாதை",
      basisEn: `${formatRashi(lagna, "en")} (${chart.core.lagna.degreeInSign.toFixed(1)}°) · D9: ${formatRashi(chart.core.lagna.navamshaRashi, "en")} · Lord ${formatGraha(lagnaLord, "en")} in H${lagnaLordObj?.house ?? "—"}`,
      basisTa: `${formatRashi(lagna, "ta")} (${chart.core.lagna.degreeInSign.toFixed(1)}°) · D9: ${formatRashi(chart.core.lagna.navamshaRashi, "ta")} · அதிபதி ${formatGraha(lagnaLord, "ta")} (${lagnaLordObj?.house ?? "—"}-ம் வீடு)`,
      textEn: `${formatRashi(lagna, "en")} rising (${lagnaMeta.elementEn}, ${lagnaMeta.natureEn}) shapes your core temperament as ${lagnaMeta.traitsEn.toLowerCase()}. Lagna Lord ${formatGraha(lagnaLord, "en")} sits in House ${lagnaLordObj?.house ?? "—"} (${lagnaLordObj ? formatRashi(lagnaLordObj.rashi, "en") : "—"}, ${describeStrength(lagnaLordObj, "en")}).${firstHouseSummaryEn}`,
      textTa: `${formatRashi(lagna, "ta")} லக்னத்தில் (${lagnaMeta.elementTa}, ${lagnaMeta.natureTa}) பிறந்துள்ளதால் ${lagnaMeta.traitsTa} என்ற இயல்பு அமையும். லக்னாதிபதி ${formatGraha(lagnaLord, "ta")} ${lagnaLordObj?.house ?? "—"}-ம் வீட்டில் (${lagnaLordObj ? formatRashi(lagnaLordObj.rashi, "ta") : "—"}, ${describeStrength(lagnaLordObj, "ta")}) உள்ளார்.${firstHouseSummaryTa}`,
    },
    {
      id: "rashi",
      titleEn: "Janma Rashi (Moon) & Nakshatra Mind",
      titleTa: "ஜென்ம ராசி & நட்சத்திர மனநிலை",
      basisEn: `${formatRashi(moonRashi, "en")} (${chart.core.rashi.degreeInSign.toFixed(1)}°) · ${formatNakshatra(chart.core.nakshatra.name, "en")} P${chart.core.nakshatra.pada} · H${moonObj?.house ?? "—"}`,
      basisTa: `${formatRashi(moonRashi, "ta")} (${chart.core.rashi.degreeInSign.toFixed(1)}°) · ${formatNakshatra(chart.core.nakshatra.name, "ta")} பாதம் ${chart.core.nakshatra.pada} · ${moonObj?.house ?? "—"}-ம் வீடு`,
      textEn: `Moon in ${formatRashi(moonRashi, "en")} (House ${moonObj?.house ?? "—"}, ${describeStrength(moonObj, "en")}) and ${formatNakshatra(chart.core.nakshatra.name, "en")} Pada ${chart.core.nakshatra.pada} (Star Lord: ${formatGraha(chart.core.nakshatra.lord, "en")}) blends ${moonMeta.traitsEn.toLowerCase()} qualities into how you process decisions.`,
      textTa: `சந்திரன் ${formatRashi(moonRashi, "ta")} ராசியில் (${moonObj?.house ?? "—"}-ம் வீடு, ${describeStrength(moonObj, "ta")}) ${formatNakshatra(chart.core.nakshatra.name, "ta")} நட்சத்திரம் ${chart.core.nakshatra.pada}-ம் பாதத்தில் (அதிபதி: ${formatGraha(chart.core.nakshatra.lord, "ta")}) உள்ளதால் ${moonMeta.traitsTa} என்ற மனநிலை காணப்படும்.`,
    },
    {
      id: "career",
      titleEn: "Career & Karma (10th House)",
      titleTa: "தொழில் & கர்ம ஸ்தானம் (10-ம் வீடு)",
      basisEn: `10th: ${formatRashi(tenthRashi, "en")} · Lord ${formatGraha(tenthLord, "en")} in H${tenthLordObj?.house ?? "—"}`,
      basisTa: `10-ம் வீடு: ${formatRashi(tenthRashi, "ta")} · அதிபதி ${formatGraha(tenthLord, "ta")} (${tenthLordObj?.house ?? "—"}-ம் வீடு)`,
      textEn: careerTextEn,
      textTa: careerTextTa,
    },
    {
      id: "wealth",
      titleEn: "Finances, Luck & Gains (2nd, 9th & 11th)",
      titleTa: "தனம், பாக்கியம் & லாபம் (2, 9 & 11-ம் வீடுகள்)",
      basisEn: `2nd ${formatGraha(secondLord, "en")} (H${secondLordObj?.house ?? "—"}) · 9th ${formatGraha(ninthLord, "en")} (H${ninthLordObj?.house ?? "—"}) · 11th ${formatGraha(eleventhLord, "en")} (H${eleventhLordObj?.house ?? "—"})`,
      basisTa: `2-ம் ${formatGraha(secondLord, "ta")} (H${secondLordObj?.house ?? "—"}) · 9-ம் ${formatGraha(ninthLord, "ta")} (H${ninthLordObj?.house ?? "—"}) · 11-ம் ${formatGraha(eleventhLord, "ta")} (H${eleventhLordObj?.house ?? "—"})`,
      textEn: `Savings lord ${formatGraha(secondLord, "en")} (H${secondLordObj?.house ?? "—"}, ${describeStrength(secondLordObj, "en")}), fortune lord ${formatGraha(ninthLord, "en")} (H${ninthLordObj?.house ?? "—"}), and gains lord ${formatGraha(eleventhLord, "en")} (H${eleventhLordObj?.house ?? "—"}) anchor financial growth.${wealthPlanetNoteEn}`,
      textTa: `தன அதிபதி ${formatGraha(secondLord, "ta")} (${secondLordObj?.house ?? "—"}-ம் வீடு, ${describeStrength(secondLordObj, "ta")}), பாக்கியாதிபதி ${formatGraha(ninthLord, "ta")} (${ninthLordObj?.house ?? "—"}-ம் வீடு) மற்றும் லாபாதிபதி ${formatGraha(eleventhLord, "ta")} (${eleventhLordObj?.house ?? "—"}-ம் வீடு) பொருளாதார நிலையை வழிநடத்துகின்றனர்.${wealthPlanetNoteTa}`,
    },
    {
      id: "dasha",
      titleEn: "Active Dasha & Current Transit Synthesis",
      titleTa: "நடப்பு தசா-புக்தி & கோச்சாரப் பலன்",
      basisEn: activeDasha
        ? `${formatGraha(activeDasha.lord, "en")} Dasha (${activeDasha.startIso.slice(0, 4)}–${activeDasha.endIso.slice(0, 4)})${activeAntar ? ` · ${formatGraha(activeAntar.lord, "en")} Bhukti` : ""}`
        : "Vimshottari Cycle",
      basisTa: activeDasha
        ? `${formatGraha(activeDasha.lord, "ta")} தசை (${activeDasha.startIso.slice(0, 4)}–${activeDasha.endIso.slice(0, 4)})${activeAntar ? ` · ${formatGraha(activeAntar.lord, "ta")} புக்தி` : ""}`
        : "விம்சோத்தரி தசை",
      textEn: activeDasha
        ? `Active ${formatGraha(activeDasha.lord, "en")} Mahadasha activates natal House ${dashaPlanetObj?.house ?? "—"} (${describeStrength(dashaPlanetObj, "en")})${activeAntar ? `, while ${formatGraha(activeAntar.lord, "en")} Antardasha (until ${activeAntar.endIso}) activates House ${antarPlanetObj?.house ?? "—"}` : ""}. Current Gochara: ${transitNoteEn}.`
        : "Active Dasha synthesis updates once your chart is computed.",
      textTa: activeDasha
        ? `நடப்பு ${formatGraha(activeDasha.lord, "ta")} மகாதசை உங்கள் ஜாதகத்தின் ${dashaPlanetObj?.house ?? "—"}-ம் வீட்டை (${describeStrength(dashaPlanetObj, "ta")}) இயக்குகிறது${activeAntar ? `; ${formatGraha(activeAntar.lord, "ta")} புக்தி (${activeAntar.endIso} வரை) ${antarPlanetObj?.house ?? "—"}-ம் வீட்டின் பலன்களைத் தருகிறது` : ""}. கோச்சாரம்: ${transitNoteTa}.`
        : "ஜாதகம் கணிக்கப்பட்ட பின் தசா-புக்தி பலன் காண்பிக்கப்படும்.",
    },
  ];
}
