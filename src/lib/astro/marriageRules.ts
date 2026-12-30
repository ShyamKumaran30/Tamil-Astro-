import {
  DIGNITY_LABELS,
  formatGraha,
  formatRashi,
  RASHI_META,
  RASHI_ORDER,
  type RashiKey,
} from "@/lib/astro/i18n";
import {
  getPoruthamProfile,
  type NakshatraPoruthamMeta,
} from "@/lib/astro/poruthamData";
import type {
  ChartPayload,
  DoubleTransitWindow,
  GenderOption,
  GrahaKey,
} from "@/lib/astro/types";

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
const SEPARATIVE_OR_DELAY = new Set<GrahaKey>(["saturn", "rahu", "ketu"]);

export interface MarriageTimingWindow {
  labelEn: string;
  labelTa: string;
  startIso: string;
  endIso: string;
  startAge: number;
  endAge: number;
  status: "past" | "current" | "upcoming";
  tier: "prime" | "favourable" | "supportive";
  hasDoubleTransit: boolean;
  doubleTransitNoteEn?: string;
  doubleTransitNoteTa?: string;
  reasonEn: string;
  reasonTa: string;
}

export interface MarriageFactor {
  kind: "accelerator" | "delay";
  textEn: string;
  textTa: string;
}

export interface MarriageIndicators {
  gender: GenderOption;
  currentAgeYears: number | null;
  currentAgeTextEn: string;
  currentAgeTextTa: string;
  timingCategory: "early" | "balanced" | "mature";
  timingCategoryLabelEn: string;
  timingCategoryLabelTa: string;
  likelyAgeRangeEn: string;
  likelyAgeRangeTa: string;
  primaryWindow: MarriageTimingWindow | null;
  factors: MarriageFactor[];
  doubleTransits: DoubleTransitWindow[];
  seventhHouseRashi: RashiKey;
  seventhLord: GrahaKey;
  seventhLordPlacement: {
    rashi: RashiKey;
    house: number;
    dignity: string;
    isRetrograde: boolean;
  } | null;
  planetsInSeventh: GrahaKey[];
  d9Lagna: RashiKey;
  d9SeventhRashi: RashiKey;
  d9SeventhLord: GrahaKey;
  karakaPlanet: GrahaKey;
  karakaPlacement: { rashi: RashiKey; house: number; dignity: string } | null;
  manglikFromLagna: boolean;
  manglikFromMoon: boolean;
  poruthamSelf: NakshatraPoruthamMeta;
  recommendedMatchStars: NakshatraPoruthamMeta[];
  candidatePartnerRashis: Array<{
    rashi: RashiKey;
    reasonEn: string;
    reasonTa: string;
    traitsEn: string;
    traitsTa: string;
  }>;
  timingWindows: MarriageTimingWindow[];
  timingSignalsEn: string[];
  timingSignalsTa: string[];
  summaryEn: string;
  summaryTa: string;
  disclaimerRequired: true;
}

function calcAgeYears(birthIso: string, targetIso: string): number {
  const b = new Date(`${birthIso}T00:00:00Z`).getTime();
  const t = new Date(`${targetIso}T00:00:00Z`).getTime();
  if (!Number.isFinite(b) || !Number.isFinite(t)) return 0;
  return Number(((t - b) / (365.25 * 86400 * 1000)).toFixed(1));
}

function calcExactCalendarAge(
  birthIso: string,
  targetIso: string
): { years: number; months: number } | null {
  const bm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthIso);
  const tm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(targetIso);
  if (!bm || !tm) return null;
  let years = Number(tm[1]) - Number(bm[1]);
  let months = Number(tm[2]) - Number(bm[2]);
  const days = Number(tm[3]) - Number(bm[3]);
  if (days < 0) months -= 1;
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years < 0) return { years: 0, months: 0 };
  return { years, months };
}

function saturnAspectsHouse(saturnHouse: number, targetHouse: number): boolean {
  const diff = ((targetHouse - saturnHouse + 12) % 12) + 1;
  return diff === 3 || diff === 7 || diff === 10;
}

function jupiterAspectsHouse(jupiterHouse: number, targetHouse: number): boolean {
  const diff = ((targetHouse - jupiterHouse + 12) % 12) + 1;
  return diff === 5 || diff === 7 || diff === 9;
}

export function evaluateMarriageIndicators(chart: ChartPayload): MarriageIndicators {
  const gender: GenderOption = chart.meta.gender ?? "male";
  const birthIso = chart.meta.birthDate ?? "";
  const nowIso = new Date().toISOString().slice(0, 10);
  const currentAgeYears = birthIso ? calcAgeYears(birthIso, nowIso) : null;
  const calAge = birthIso ? calcExactCalendarAge(birthIso, nowIso) : null;

  const currentAgeTextEn = calAge
    ? `${calAge.years} yrs ${calAge.months} mos`
    : "Unknown";
  const currentAgeTextTa = calAge
    ? `${calAge.years} வயது ${calAge.months} மாதம்`
    : "தெரியாது";

  const lagna = chart.core.lagna.rashi;
  const lagnaIdx = RASHI_ORDER.indexOf(lagna);
  const seventhHouseRashi = RASHI_ORDER[(lagnaIdx + 6) % 12];
  const seventhLord = RASHI_LORDS[seventhHouseRashi];
  const secondRashi = RASHI_ORDER[(lagnaIdx + 1) % 12];
  const eleventhRashi = RASHI_ORDER[(lagnaIdx + 10) % 12];

  const lordPlanet = chart.planets.find((p) => p.graha === seventhLord);
  const saturnPlanet = chart.planets.find((p) => p.graha === "saturn");
  const jupiterPlanet = chart.planets.find((p) => p.graha === "jupiter");
  const venusPlanet = chart.planets.find((p) => p.graha === "venus");
  const rahuPlanet = chart.planets.find((p) => p.graha === "rahu");
  const ketuPlanet = chart.planets.find((p) => p.graha === "ketu");

  const planetsInSeventh = chart.planets
    .filter((p) => p.house === 7)
    .map((p) => p.graha);

  const d9Lagna = chart.core.lagna.navamshaRashi;
  const d9LagnaIdx = RASHI_ORDER.indexOf(d9Lagna);
  const d9SeventhRashi = RASHI_ORDER[(d9LagnaIdx + 6) % 12];
  const d9SeventhLord = RASHI_LORDS[d9SeventhRashi];

  const karakaPlanet: GrahaKey = gender === "female" ? "jupiter" : "venus";
  const karakaObj = chart.planets.find((p) => p.graha === karakaPlanet);

  // Manglik check from Lagna and Moon
  const marsObj = chart.planets.find((p) => p.graha === "mars");
  const moonIdx = RASHI_ORDER.indexOf(chart.core.rashi.name);
  const marsIdx = marsObj ? RASHI_ORDER.indexOf(marsObj.rashi) : -1;
  const marsFromMoon = marsIdx >= 0 ? ((marsIdx - moonIdx + 12) % 12) + 1 : -1;
  const manglikFromLagna = marsObj
    ? [1, 2, 4, 7, 8, 12].includes(marsObj.house)
    : false;
  const manglikFromMoon = [1, 2, 4, 7, 8, 12].includes(marsFromMoon);

  // Classical Marriage Timing Score (Early vs Balanced vs Mature/Delayed)
  const factors: MarriageFactor[] = [];
  let delayScore = 0;

  if (saturnPlanet?.house === 7) {
    delayScore += 2;
    factors.push({
      kind: "delay",
      textEn: "Saturn (Shani) occupies the 7th house — traditionally brings steady, mature commitment.",
      textTa: "சனி 7-ம் வீட்டில் இருப்பதால் நிதானமான, முதிர்ந்த வயதில் திருமணம் அமையும்.",
    });
  } else if (saturnPlanet && saturnAspectsHouse(saturnPlanet.house, 7)) {
    delayScore += 1;
    factors.push({
      kind: "delay",
      textEn: `Saturn aspects the 7th house from H${saturnPlanet.house} — encourages patience and lasting bonds.`,
      textTa: `சனி ${saturnPlanet.house}-ம் வீட்டிலிருந்து 7-ம் வீட்டைப் பார்ப்பதால் சற்று நிதானமான காலத்தில் திருமணம் கூடும்.`,
    });
  }

  if (
    saturnPlanet &&
    lordPlanet &&
    (saturnPlanet.rashi === lordPlanet.rashi ||
      saturnAspectsHouse(saturnPlanet.house, lordPlanet.house))
  ) {
    delayScore += 1;
    factors.push({
      kind: "delay",
      textEn: `Saturn influences 7th lord ${formatGraha(seventhLord, "en")} — favours practical timing after career clarity.`,
      textTa: `சனி 7-ம் அதிபதி ${formatGraha(seventhLord, "ta")}-உடன் தொடர்பு கொள்வதால் தொழில் நிலைத்தன்மைக்குப் பின் திருமணம் அமையும்.`,
    });
  }

  if (rahuPlanet?.house === 7 || ketuPlanet?.house === 7) {
    delayScore += 1;
    factors.push({
      kind: "delay",
      textEn: "Rahu/Ketu on the 1–7 axis adds unconventional timing and careful partner vetting.",
      textTa: "1–7 அச்சில் ராகு/கேது இருப்பதால் துணையை நன்கு ஆராய்ந்து தேர்வு செய்வது நல்லது.",
    });
  }

  if (lordPlanet && [6, 8, 12].includes(lordPlanet.house)) {
    delayScore += 1;
    factors.push({
      kind: "delay",
      textEn: `7th lord sits in Dusthana house H${lordPlanet.house} — rewards deliberate timing and full D9 matching.`,
      textTa: `7-ம் அதிபதி ${lordPlanet.house}-ம் மறைவு ஸ்தானத்தில் உள்ளதால் தாமதமானாலும் நவாம்சப் பொருத்தத்துடன் சுப பலன் தரும்.`,
    });
  }

  if (lordPlanet?.isRetrograde && lordPlanet.graha !== "rahu" && lordPlanet.graha !== "ketu") {
    delayScore += 1;
    factors.push({
      kind: "delay",
      textEn: `7th lord ${formatGraha(seventhLord, "en")} is retrograde (Vakri) — timing often consolidates after reconsideration.`,
      textTa: `7-ம் அதிபதி ${formatGraha(seventhLord, "ta")} வக்ரம் பெற்றுள்ளதால் ஆழ்ந்த ஆலோசனைக்குப் பின் திருமணம் உறுதியாகும்.`,
    });
  }

  if (planetsInSeventh.some((g) => BENEFICS.has(g))) {
    delayScore -= 2;
    const bens = planetsInSeventh
      .filter((g) => BENEFICS.has(g))
      .map((g) => formatGraha(g, "en"))
      .join(", ");
    const bensTa = planetsInSeventh
      .filter((g) => BENEFICS.has(g))
      .map((g) => formatGraha(g, "ta"))
      .join(", ");
    factors.push({
      kind: "accelerator",
      textEn: `Natural benefic (${bens}) occupies the 7th house — supports timely harmony.`,
      textTa: `சுப கிரகம் (${bensTa}) 7-ம் வீட்டில் இருப்பதால் சரியான காலத்தில் திருமண யோகம் கைகூடும்.`,
    });
  }

  if (jupiterPlanet && (jupiterPlanet.house === 7 || jupiterAspectsHouse(jupiterPlanet.house, 7))) {
    delayScore -= 2;
    factors.push({
      kind: "accelerator",
      textEn: `Jupiter (Guru) aspects/occupies the 7th house from H${jupiterPlanet.house} — strong blessing for marriage.`,
      textTa: `குரு ${jupiterPlanet.house}-ம் வீட்டிலிருந்து 7-ம் வீட்டைப் பார்ப்பதால் (அ) இருப்பதால் திருமண பாக்கியம் வலுப்பெறும்.`,
    });
  }

  if (venusPlanet && ["exalted", "own", "moolatrikona", "friendly"].includes(venusPlanet.dignity)) {
    delayScore -= 1;
    factors.push({
      kind: "accelerator",
      textEn: `Venus (Sukran) has ${DIGNITY_LABELS[venusPlanet.dignity].en} dignity in H${venusPlanet.house} — supports affectionate union.`,
      textTa: `சுக்கிரன் ${venusPlanet.house}-ம் வீட்டில் (${DIGNITY_LABELS[venusPlanet.dignity].ta}) பலமாக உள்ளதால் நல்ல தாம்பத்திய அமைப்பு அமையும்.`,
    });
  }

  if (lordPlanet && [1, 4, 5, 7, 9, 10, 11].includes(lordPlanet.house) && !SEPARATIVE_OR_DELAY.has(seventhLord)) {
    delayScore -= 1;
    factors.push({
      kind: "accelerator",
      textEn: `7th lord sits strongly in Kendra/Trikona/Labha house H${lordPlanet.house}.`,
      textTa: `7-ம் அதிபதி ${lordPlanet.house}-ம் (கேந்திரம்/திரிகோணம்/லாபம்) பலமான வீட்டில் உள்ளார்.`,
    });
  }

  const timingCategory: "early" | "balanced" | "mature" =
    delayScore >= 2 ? "mature" : delayScore <= -2 ? "early" : "balanced";

  const minIdealAge = timingCategory === "early" ? 21 : timingCategory === "balanced" ? 24 : 27;
  const maxIdealAge = timingCategory === "early" ? 26 : timingCategory === "balanced" ? 29 : 34;

  const timingCategoryLabelEn =
    timingCategory === "early"
      ? `Timely / Early Tendency (${minIdealAge}–${maxIdealAge} yrs)`
      : timingCategory === "balanced"
        ? `Balanced / Standard Timing (${minIdealAge}–${maxIdealAge} yrs)`
        : `Mature / Later Commitment (${minIdealAge}–${maxIdealAge} yrs)`;

  const timingCategoryLabelTa =
    timingCategory === "early"
      ? `இளமை / உரிய கால யோகம் (${minIdealAge}–${maxIdealAge} வயது)`
      : timingCategory === "balanced"
        ? `சமச்சீர் / இயல்பான காலம் (${minIdealAge}–${maxIdealAge} வயது)`
        : `முதிர்ந்த / நிதானமான காலம் (${minIdealAge}–${maxIdealAge} வயது)`;

  // Candidate Partner Rashis
  const candidateMap = new Map<
    RashiKey,
    { reasonEn: string[]; reasonTa: string[] }
  >();
  const addCandidate = (r: RashiKey, reasonEn: string, reasonTa: string) => {
    const existing = candidateMap.get(r) ?? { reasonEn: [], reasonTa: [] };
    existing.reasonEn.push(reasonEn);
    existing.reasonTa.push(reasonTa);
    candidateMap.set(r, existing);
  };

  addCandidate(
    seventhHouseRashi,
    "7th House (Kalathra Sthana) from Lagna",
    "லக்னத்தின் 7-ம் வீடு (களத்திர ஸ்தானம்)"
  );
  if (lordPlanet) {
    addCandidate(
      lordPlanet.rashi,
      `Placement of 7th Lord (${formatGraha(seventhLord, "en")})`,
      `7-ம் அதிபதி (${formatGraha(seventhLord, "ta")}) நின்ற ராசி`
    );
  }
  addCandidate(
    d9SeventhRashi,
    "Navamsha (D9) 7th House sign",
    "நவாம்ச (D9) 7-ம் வீடு"
  );
  const moonSeventhRashi = RASHI_ORDER[(moonIdx + 6) % 12];
  addCandidate(
    moonSeventhRashi,
    "7th sign from Janma Moon Rashi",
    "சந்திர ராசிக்கு 7-ம் இடம்"
  );

  const candidatePartnerRashis = Array.from(candidateMap.entries()).map(
    ([rashi, reasons]) => ({
      rashi,
      reasonEn: reasons.reasonEn.join(" · "),
      reasonTa: reasons.reasonTa.join(" · "),
      traitsEn: RASHI_META[rashi].traitsEn,
      traitsTa: RASHI_META[rashi].traitsTa,
    })
  );

  // Build Marriage-Age Windows by intersecting Vimshottari Dasha/Antardasha + JPL Double Transit
  const marriageSignificators = new Set<GrahaKey>([
    seventhLord,
    RASHI_LORDS[secondRashi],
    RASHI_LORDS[eleventhRashi],
    "venus",
    "jupiter",
    d9SeventhLord,
  ]);
  const doubleTransits = chart.marriageDoubleTransits ?? [];
  const rawWindows: MarriageTimingWindow[] = [];

  for (const maha of chart.dashas) {
    for (const antar of maha.antardashas ?? []) {
      const startAge = birthIso ? calcAgeYears(birthIso, antar.startIso) : 0;
      const endAge = birthIso ? calcAgeYears(birthIso, antar.endIso) : 0;

      // Focus classical marriage-age window strictly between ages 19 and 42
      if (endAge < 19 || startAge > 42) continue;

      const mahaLink = marriageSignificators.has(maha.lord);
      const antarLink = marriageSignificators.has(antar.lord);
      if (!mahaLink && !antarLink) continue;

      // Check overlap with astronomical Guru-Shani Double Transit
      const dtHit = doubleTransits.find(
        (dt) => dt.endAge >= startAge && dt.startAge <= endAge
      );

      const status: "past" | "current" | "upcoming" =
        antar.endIso < nowIso
          ? "past"
          : antar.startIso <= nowIso && antar.endIso >= nowIso
            ? "current"
            : "upcoming";

      const isPrime = Boolean(dtHit && (mahaLink || antarLink));
      const isFavourable = Boolean(dtHit || (mahaLink && antarLink));
      const tier: "prime" | "favourable" | "supportive" = isPrime
        ? "prime"
        : isFavourable
          ? "favourable"
          : "supportive";

      rawWindows.push({
        labelEn: `${formatGraha(maha.lord, "en")} – ${formatGraha(antar.lord, "en")}`,
        labelTa: `${formatGraha(maha.lord, "ta")} – ${formatGraha(antar.lord, "ta")}`,
        startIso: antar.startIso,
        endIso: antar.endIso,
        startAge,
        endAge,
        status,
        tier,
        hasDoubleTransit: Boolean(dtHit),
        doubleTransitNoteEn: dtHit
          ? `Guru (${formatRashi(dtHit.jupiterRashi, "en")}) & Shani (${formatRashi(dtHit.saturnRashi, "en")}) Double Transit at Age ${dtHit.startAge}–${dtHit.endAge}`
          : undefined,
        doubleTransitNoteTa: dtHit
          ? `வயது ${dtHit.startAge}–${dtHit.endAge}: குரு (${formatRashi(dtHit.jupiterRashi, "ta")}) & சனி (${formatRashi(dtHit.saturnRashi, "ta")}) இரட்டைப் பெயர்ச்சி`
          : undefined,
        reasonEn: isPrime
          ? "Strongest alignment: Marriage Dasha/Bhukti overlaps Guru–Shani Double Transit on 7th house/lord."
          : mahaLink && antarLink
            ? "Both Dasha and Bhukti lords activate 7th/2nd/11th/Kalathra Karaka."
            : dtHit
              ? "Guru–Shani Double Transit supports marriage events during this sub-period."
              : "Sub-period activates a marriage-significator lord.",
        reasonTa: isPrime
          ? "மிக வலிமையான காலம்: திருமண தசா-புக்தியும் குரு–சனி இரட்டைப் பெயர்ச்சியும் 7-ம் வீட்டை இணைக்கின்றன."
          : mahaLink && antarLink
            ? "தசை மற்றும் புக்தி அதிபதிகள் இருவரும் 7/2/11/காரக பாவகங்களை இயக்குகின்றனர்."
            : dtHit
              ? "குரு–சனி இரட்டைப் பெயர்ச்சி இந்த புக்தி காலத்தில் திருமண ஆதரவு தருகிறது."
              : "திருமண காரக கிரகத்தின் புக்தி காலம்.",
      });
    }
  }

  // Sort: prefer Prime windows within classical age range, keep chronological order for display
  const primeCandidates = rawWindows.filter(
    (w) =>
      (w.tier === "prime" || w.tier === "favourable") &&
      w.endAge >= minIdealAge - 1 &&
      w.startAge <= maxIdealAge + 4
  );

  const classicalPrime =
    primeCandidates.find((w) => w.tier === "prime") ??
    rawWindows.find((w) => w.tier === "prime" && w.startAge >= 20 && w.startAge <= 36) ??
    primeCandidates[0] ??
    null;

  const currentOrUpcomingPrime = rawWindows.find(
    (w) => (w.status === "current" || w.status === "upcoming") && w.tier === "prime"
  );
  const currentOrUpcomingAny = rawWindows.find(
    (w) => (w.status === "current" || w.status === "upcoming") && w.tier === "favourable"
  );

  const primaryWindow =
    (currentAgeYears !== null && currentAgeYears > 42
      ? classicalPrime ?? rawWindows.find((w) => w.tier === "favourable") ?? null
      : currentAgeYears !== null && currentAgeYears >= maxIdealAge
        ? currentOrUpcomingPrime ?? currentOrUpcomingAny ?? classicalPrime
        : primeCandidates.find((w) => w.tier === "prime" && w.status !== "past") ??
          primeCandidates[0] ??
          currentOrUpcomingPrime ??
          rawWindows[0]) ?? null;

  const likelyAgeRangeEn = primaryWindow
    ? `Age ${Math.max(21, Math.floor(primaryWindow.startAge))} – ${Math.ceil(primaryWindow.endAge)} yrs (${primaryWindow.startIso.slice(0, 4)}–${primaryWindow.endIso.slice(0, 4)})`
    : `Age ${minIdealAge} – ${maxIdealAge} yrs`;

  const likelyAgeRangeTa = primaryWindow
    ? `${Math.max(21, Math.floor(primaryWindow.startAge))} – ${Math.ceil(primaryWindow.endAge)} வயது (${primaryWindow.startIso.slice(0, 4)}–${primaryWindow.endIso.slice(0, 4)})`
    : `${minIdealAge} – ${maxIdealAge} வயது`;

  // Keep up to 10 most informative windows (prioritize prime/favourable + current/upcoming)
  const timingWindows = rawWindows
    .filter((w) => w.tier !== "supportive" || w.status === "current")
    .slice(0, 10);

  const timingSignalsEn: string[] = [
    `Classical timing profile: ${timingCategoryLabelEn}.`,
    `Primary indicative window: ${likelyAgeRangeEn}${primaryWindow?.hasDoubleTransit ? " (confirmed by JPL Guru–Shani Double Transit)" : ""}.`,
  ];
  const timingSignalsTa: string[] = [
    `திருமணக் கால அமைப்பு: ${timingCategoryLabelTa}.`,
    `முதன்மை திருமண வயது வாய்ப்பு: ${likelyAgeRangeTa}${primaryWindow?.hasDoubleTransit ? " (குரு–சனி இரட்டைப் பெயர்ச்சி உறுதி)" : ""}.`,
  ];

  const transitJupiter = chart.transits.positions.find(
    (p) => p.graha === "jupiter"
  );
  if (transitJupiter) {
    const jupIdx = RASHI_ORDER.indexOf(transitJupiter.rashi);
    const sevIdx = RASHI_ORDER.indexOf(seventhHouseRashi);
    const diff = ((sevIdx - jupIdx + 12) % 12) + 1;
    if ([1, 5, 7, 9].includes(diff)) {
      timingSignalsEn.push(
        `Current transit Guru in ${formatRashi(transitJupiter.rashi, "en")} gives Guru Bala to your 7th house.`
      );
      timingSignalsTa.push(
        `தற்போதைய கோச்சார குரு ${formatRashi(transitJupiter.rashi, "ta")} ராசியில் நின்று 7-ம் வீட்டிற்கு குரு பலம் தருகிறார்.`
      );
    }
  }

  if (chart.meta.timePrecision !== "exact") {
    timingSignalsEn.push(
      "Birth time is non-exact; use ±15m/±30m adjustment because 7th house and D9 cues shift with Lagna."
    );
    timingSignalsTa.push(
      "பிறப்பு நேரம் தோராயமானது என்பதால் ±15/±30 நிமிட திருத்தம் மூலம் லக்னம் மற்றும் D9-ஐச் சரிபார்க்கவும்."
    );
  }

  const porutham = getPoruthamProfile(chart.core.nakshatra.name);

  const lordHouseTextEn = lordPlanet
    ? `${formatRashi(lordPlanet.rashi, "en")} (House ${lordPlanet.house}, ${DIGNITY_LABELS[lordPlanet.dignity].en})`
    : "—";
  const lordHouseTextTa = lordPlanet
    ? `${formatRashi(lordPlanet.rashi, "ta")} (${lordPlanet.house}-ம் வீடு, ${DIGNITY_LABELS[lordPlanet.dignity].ta})`
    : "—";

  const summaryEn = `Indicative marriage window: ${likelyAgeRangeEn} (${timingCategoryLabelEn}). Your 7th House is ${formatRashi(seventhHouseRashi, "en")}, ruled by ${formatGraha(seventhLord, "en")} in ${lordHouseTextEn}. Navamsha (D9) 7th house is ${formatRashi(d9SeventhRashi, "en")}. Primary Karaka ${formatGraha(karakaPlanet, "en")} sits in House ${karakaObj?.house ?? "—"}.`;
  const summaryTa = `முதன்மை திருமண வயது வாய்ப்பு: ${likelyAgeRangeTa} (${timingCategoryLabelTa}). உங்கள் 7-ம் வீடு ${formatRashi(seventhHouseRashi, "ta")}, அதிபதி ${formatGraha(seventhLord, "ta")} ${lordHouseTextTa} நிலையில் உள்ளார். நவாம்ச (D9) 7-ம் வீடு ${formatRashi(d9SeventhRashi, "ta")}. காரகர் ${formatGraha(karakaPlanet, "ta")} ${karakaObj?.house ?? "—"}-ம் வீட்டில் உள்ளார்.`;

  return {
    gender,
    currentAgeYears,
    currentAgeTextEn,
    currentAgeTextTa,
    timingCategory,
    timingCategoryLabelEn,
    timingCategoryLabelTa,
    likelyAgeRangeEn,
    likelyAgeRangeTa,
    primaryWindow,
    factors,
    doubleTransits,
    seventhHouseRashi,
    seventhLord,
    seventhLordPlacement: lordPlanet
      ? {
          rashi: lordPlanet.rashi,
          house: lordPlanet.house,
          dignity: DIGNITY_LABELS[lordPlanet.dignity].en,
          isRetrograde: lordPlanet.isRetrograde,
        }
      : null,
    planetsInSeventh,
    d9Lagna,
    d9SeventhRashi,
    d9SeventhLord,
    karakaPlanet,
    karakaPlacement: karakaObj
      ? {
          rashi: karakaObj.rashi,
          house: karakaObj.house,
          dignity: DIGNITY_LABELS[karakaObj.dignity].en,
        }
      : null,
    manglikFromLagna,
    manglikFromMoon,
    poruthamSelf: porutham.self,
    recommendedMatchStars: porutham.recommendedMatches,
    candidatePartnerRashis,
    timingWindows,
    timingSignalsEn,
    timingSignalsTa,
    summaryEn,
    summaryTa,
    disclaimerRequired: true,
  };
}
