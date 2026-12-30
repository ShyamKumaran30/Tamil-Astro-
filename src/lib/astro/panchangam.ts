import * as Astronomy from "astronomy-engine";
import { RASHI_ORDER, type RashiKey } from "@/lib/astro/i18n";
import { localToUtcIso } from "@/lib/astro/normalizeInput";
import type {
  ChartPayload,
  MuhurtaWindow,
  PanchangAngaDetail,
  PanchangAngaTransition,
  PanchangSettings,
  TamilDateInfo,
} from "@/lib/astro/types";

export const NAKSHATRA_NAMES_EN = [
  "Ashwini",
  "Bharani",
  "Krittika",
  "Rohini",
  "Mrigashira",
  "Ardra",
  "Punarvasu",
  "Pushya",
  "Ashlesha",
  "Magha",
  "Purva Phalguni",
  "Uttara Phalguni",
  "Hasta",
  "Chitra",
  "Swati",
  "Vishakha",
  "Anuradha",
  "Jyeshtha",
  "Mula",
  "Purva Ashadha",
  "Uttara Ashadha",
  "Shravana",
  "Dhanishta",
  "Shatabhisha",
  "Purva Bhadrapada",
  "Uttara Bhadrapada",
  "Revati",
] as const;

export const NAKSHATRA_NAMES_TA = [
  "அஸ்வினி",
  "பரணி",
  "கார்த்திகை",
  "ரோகிணி",
  "மிருகசீரிடம்",
  "திருவாதிரை",
  "புனர்பூசம்",
  "பூசம்",
  "ஆயில்யம்",
  "மகம்",
  "பூரம்",
  "உத்திரம்",
  "ஹஸ்தம்",
  "சித்திரை",
  "சுவாதி",
  "விசாகம்",
  "அனுஷம்",
  "கேட்டை",
  "மூலம்",
  "பூராடம்",
  "உத்திராடம்",
  "திருவோணம்",
  "அவிட்டம்",
  "சதயம்",
  "பூரட்டாதி",
  "உத்திரட்டாதி",
  "ரேவதி",
] as const;

export const TITHI_NAMES_EN = [
  "Shukla Pratipada", "Shukla Dwitiya", "Shukla Tritiya", "Shukla Chaturthi", "Shukla Panchami",
  "Shukla Shashthi", "Shukla Saptami", "Shukla Ashtami", "Shukla Navami", "Shukla Dashami",
  "Shukla Ekadashi", "Shukla Dwadashi", "Shukla Trayodashi", "Shukla Chaturdashi", "Purnima",
  "Krishna Pratipada", "Krishna Dwitiya", "Krishna Tritiya", "Krishna Chaturthi", "Krishna Panchami",
  "Krishna Shashthi", "Krishna Saptami", "Krishna Ashtami", "Krishna Navami", "Krishna Dashami",
  "Krishna Ekadashi", "Krishna Dwadashi", "Krishna Trayodashi", "Krishna Chaturdashi", "Amavasya",
] as const;

export const TITHI_NAMES_TA = [
  "சுக்ல பிரதமை", "சுக்ல துதியை", "சுக்ல திருதியை", "சுக்ல சதுர்த்தி", "சுக்ல பஞ்சமி",
  "சுக்ல சஷ்டி", "சுக்ல சப்தமி", "சுக்ல அஷ்டமி", "சுக்ல நவமி", "சுக்ல தசமி",
  "சுக்ல ஏகாதசி", "சுக்ல துவாதசி", "சுக்ல திரயோதசி", "சுக்ல சதுர்த்தசி", "பௌர்ணமி",
  "கிருஷ்ண பிரதமை", "கிருஷ்ண துதியை", "கிருஷ்ண திருதியை", "கிருஷ்ண சதுர்த்தி", "கிருஷ்ண பஞ்சமி",
  "கிருஷ்ண சஷ்டி", "கிருஷ்ண சப்தமி", "கிருஷ்ண அஷ்டமி", "கிருஷ்ண நவமி", "கிருஷ்ண தசமி",
  "கிருஷ்ண ஏகாதசி", "கிருஷ்ண துவாதசி", "கிருஷ்ண திரயோதசி", "கிருஷ்ண சதுர்த்தசி", "அமாவாசை",
] as const;

export const YOGA_NAMES: ReadonlyArray<readonly [string, string]> = [
  ["Vishkambha", "விஷ்கம்பம்"], ["Priti", "பிரிதி"], ["Ayushman", "ஆயுஷ்மான்"],
  ["Saubhagya", "சௌபாக்கியம்"], ["Shobhana", "சோபனம்"], ["Atiganda", "அதிகண்டம்"],
  ["Sukarma", "சுகர்மம்"], ["Dhriti", "திருதி"], ["Shoola", "சூலம்"],
  ["Ganda", "கண்டம்"], ["Vriddhi", "விருத்தி"], ["Dhruva", "துருவம்"],
  ["Vyaghata", "வியாகாதம்"], ["Harshana", "ஹர்ஷணம்"], ["Vajra", "வஜ்ரம்"],
  ["Siddhi", "சித்தி"], ["Vyatipata", "வியதீபாதம்"], ["Variyan", "வரியான்"],
  ["Parigha", "பரிகம்"], ["Shiva", "சிவம்"], ["Siddha", "சித்தம்"],
  ["Sadhya", "சாத்தியம்"], ["Shubha", "சுபம்"], ["Shukla", "சுக்லம்"],
  ["Brahma", "பிரம்மம்"], ["Indra", "இந்திரம்"], ["Vaidhriti", "வைதிருதி"],
];

export const KARANA_CYCLE: ReadonlyArray<readonly [string, string]> = [
  ["Bava", "பவம்"], ["Balava", "பாலவம்"], ["Kaulava", "கௌலவம்"],
  ["Taitila", "தைதுலம்"], ["Garaja", "கரசை"], ["Vanija", "வணிசை"], ["Vishti", "பத்திரை"],
];

export const TAMIL_MONTHS: Record<RashiKey, { en: string; ta: string }> = {
  Mesha: { en: "Chithirai", ta: "சித்திரை" },
  Vrishabha: { en: "Vaikasi", ta: "வைகாசி" },
  Mithuna: { en: "Aani", ta: "ஆனி" },
  Karka: { en: "Aadi", ta: "ஆடி" },
  Simha: { en: "Avani", ta: "ஆவணி" },
  Kanya: { en: "Purattasi", ta: "புரட்டாசி" },
  Tula: { en: "Aippasi", ta: "ஐப்பசி" },
  Vrishchika: { en: "Karthigai", ta: "கார்த்திகை" },
  Dhanus: { en: "Margazhi", ta: "மார்கழி" },
  Makara: { en: "Thai", ta: "தை" },
  Kumbha: { en: "Maasi", ta: "மாசி" },
  Meena: { en: "Panguni", ta: "பங்குனி" },
};

const AYANAMSA_LABELS: Record<"lahiri" | "raman" | "kp", string> = {
  lahiri: "Lahiri (Chitra Paksha)",
  raman: "B.V. Raman",
  kp: "KP (Krishnamurti)",
};

export function wrap360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/**
 * Lahiri (Chitra Paksha) true ayanamsa aligned to Swiss Ephemeris SE_SIDM_LAHIRI
 * (23°51'25.5324" = 23.8570923° at J2000.0 + precession + nutation in longitude dpsi).
 */
export function computeAyanamsaDeg(
  astroTime: Astronomy.AstroTime,
  type: "lahiri" | "raman" | "kp"
): number {
  const centuriesSinceJ2000 = astroTime.ut / 36525.0;
  const precessionDeg =
    1.3968878 * centuriesSinceJ2000 +
    0.0003086 * centuriesSinceJ2000 * centuriesSinceJ2000;
  const nutationDeg = Astronomy.e_tilt(astroTime).dpsi / 3600.0;

  if (type === "raman") {
    return 22.4602778 + precessionDeg + nutationDeg;
  }
  if (type === "kp") {
    return 23.7586111 + precessionDeg + nutationDeg;
  }
  return 23.8570923 + precessionDeg + nutationDeg;
}

export function getTropicalLongitude(
  body: Astronomy.Body,
  time: Astronomy.AstroTime
): number {
  const vec = Astronomy.GeoVector(body, time, true);
  return wrap360(Astronomy.Ecliptic(vec).elon);
}

export function getKaranaPair(halfTithiIdx: number): readonly [string, string] {
  const h = ((halfTithiIdx % 60) + 60) % 60;
  if (h === 0) return ["Kimstughna", "கிம்ஸ்துக்னம்"];
  if (h === 57) return ["Shakuni", "சகுனி"];
  if (h === 58) return ["Chatushpada", "சதுஷ்பாதம்"];
  if (h === 59) return ["Naga", "நாகம்"];
  return KARANA_CYCLE[(h - 1) % 7];
}

/** Round to nearest minute before formatting HH:MM (avoids truncation like 06:39:51 -> 06:39). */
export function formatRoundedLocalHHMM(date: Date, timeZone: string): string {
  const rounded = new Date(Math.round(date.getTime() / 60000) * 60000);
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(rounded);
}

export function formatLocalDateYYYYMMDD(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function addCalendarDays(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function diffCalendarDays(laterIso: string, earlierIso: string): number {
  const [y1, m1, d1] = laterIso.split("-").map(Number);
  const [y2, m2, d2] = earlierIso.split("-").map(Number);
  const ms1 = Date.UTC(y1, m1 - 1, d1);
  const ms2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((ms1 - ms2) / 86400000);
}

function siderealSunAt(
  ms: number,
  ayanamsaType: "lahiri" | "raman" | "kp"
): number {
  const t = Astronomy.MakeTime(new Date(ms));
  const ayan = computeAyanamsaDeg(t, ayanamsaType);
  return wrap360(getTropicalLongitude(Astronomy.Body.Sun, t) - ayan);
}

function siderealSunMoonAt(
  ms: number,
  ayanamsaType: "lahiri" | "raman" | "kp"
): { sunSid: number; moonSid: number } {
  const t = Astronomy.MakeTime(new Date(ms));
  const ayan = computeAyanamsaDeg(t, ayanamsaType);
  return {
    sunSid: wrap360(getTropicalLongitude(Astronomy.Body.Sun, t) - ayan),
    moonSid: wrap360(getTropicalLongitude(Astronomy.Body.Moon, t) - ayan),
  };
}

function bisectAngleCrossing(
  loMs: number,
  hiMs: number,
  angleAt: (ms: number) => number,
  targetDeg: number,
  iterations = 14
): number {
  let a = loMs;
  let b = hiMs;
  for (let i = 0; i < iterations; i++) {
    const mid = (a + b) / 2;
    if (wrap360(angleAt(mid) - targetDeg) > 180) {
      a = mid;
    } else {
      b = mid;
    }
  }
  return (a + b) / 2;
}

/**
 * Tamil solar month & day number derived astronomically from Sankranti (Sun entering the sidereal sign).
 * Uses the Sun's mean daily speed (~0.9856°/day) to jump straight to the Sankranti bracket (±2 days)
 * instead of stepping 72 times, cutting CPU cost dramatically with identical accuracy.
 */
export function computeTamilDateFromSankranti(
  targetDateLocal: string,
  sunriseDate: Date,
  sunsetDate: Date,
  observer: Astronomy.Observer,
  timezone: string,
  ayanamsaType: "lahiri" | "raman" | "kp"
): TamilDateInfo {
  const sunAtSunset = siderealSunAt(sunsetDate.getTime(), ayanamsaType);
  const signIdx = Math.floor(sunAtSunset / 30) % 12;
  const rashi = RASHI_ORDER[signIdx];
  const targetBoundary = signIdx * 30;
  const degIntoSign = wrap360(sunAtSunset - targetBoundary);

  const DAY_MS = 86400 * 1000;
  const estDaysAgo = degIntoSign / 0.985647;
  const estMs = sunsetDate.getTime() - estDaysAgo * DAY_MS;

  let loMs = estMs - 2 * DAY_MS;
  let hiMs = Math.min(sunsetDate.getTime(), estMs + 2 * DAY_MS);

  // Guard against rare boundary misses (e.g., very close to 0° or 30°)
  if (wrap360(siderealSunAt(loMs, ayanamsaType) - targetBoundary) <= 180) {
    loMs -= 3 * DAY_MS;
  }
  if (wrap360(siderealSunAt(hiMs, ayanamsaType) - targetBoundary) > 180) {
    hiMs = sunsetDate.getTime();
  }

  const sankrantiMs = bisectAngleCrossing(
    loMs,
    hiMs,
    (ms) => siderealSunAt(ms, ayanamsaType),
    targetBoundary,
    15
  );
  const sankrantiDate = new Date(sankrantiMs);
  const sankrantiDateLocal = formatLocalDateYYYYMMDD(sankrantiDate, timezone);

  // Determine sunset on the Sankranti's local civil day to apply the Tamil Day-1 rule.
  const sMidnight = new Date(
    localToUtcIso(sankrantiDateLocal, "00:00", timezone)
  );
  const sRise = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    observer,
    +1,
    sMidnight,
    1.5
  );
  const sSet = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    observer,
    -1,
    sRise ? sRise.date : sMidnight,
    1.5
  );
  const sankrantiDaySunsetMs = sSet
    ? sSet.date.getTime()
    : sankrantiMs + 6 * 3600 * 1000;

  const dayOneDateLocal =
    sankrantiMs <= sankrantiDaySunsetMs
      ? sankrantiDateLocal
      : addCalendarDays(sankrantiDateLocal, 1);

  const day = Math.max(1, diffCalendarDays(targetDateLocal, dayOneDateLocal) + 1);
  void sunriseDate;

  return {
    monthEn: TAMIL_MONTHS[rashi].en,
    monthTa: TAMIL_MONTHS[rashi].ta,
    rashi,
    day,
    sankrantiIso: sankrantiDate.toISOString(),
    sankrantiLocal: `${sankrantiDateLocal} ${formatRoundedLocalHHMM(sankrantiDate, timezone)}`,
    dayOneDateLocal,
  };
}

function solveAngaTransitions(params: {
  samples: Array<{ ms: number; angle: number }>;
  timezone: string;
  count: number;
  spanDeg: number;
  angleAt: (ms: number) => number;
  labelOf: (index: number) => { en: string; ta: string };
}): PanchangAngaDetail {
  const { samples, timezone, count, spanDeg, angleAt, labelOf } = params;

  const startIdx = Math.floor(wrap360(samples[0].angle) / spanDeg) % count;
  const startLabel = labelOf(startIdx);

  const transitions: PanchangAngaTransition[] = [];
  let prevMs = samples[0].ms;
  let prevIdx = startIdx;

  for (let s = 1; s < samples.length; s++) {
    const sampleMs = samples[s].ms;
    const sampleIdx = Math.floor(wrap360(samples[s].angle) / spanDeg) % count;

    if (sampleIdx !== prevIdx) {
      let currentIdx = prevIdx;
      let bracketLo = prevMs;
      while (currentIdx !== sampleIdx) {
        const nextIdx = (currentIdx + 1) % count;
        const boundaryDeg = (nextIdx * spanDeg) % 360;
        const crossMs = bisectAngleCrossing(
          bracketLo,
          sampleMs,
          angleAt,
          boundaryDeg,
          12
        );
        const crossDate = new Date(crossMs);
        const nextLbl = labelOf(nextIdx);
        transitions.push({
          index: currentIdx,
          name: labelOf(currentIdx).en,
          nameTa: labelOf(currentIdx).ta,
          endIso: crossDate.toISOString(),
          endLocal: formatRoundedLocalHHMM(crossDate, timezone),
          nextIndex: nextIdx,
          nextName: nextLbl.en,
          nextNameTa: nextLbl.ta,
        });
        currentIdx = nextIdx;
        bracketLo = crossMs + 1000;
        if (transitions.length >= 4) break;
      }
      prevIdx = sampleIdx;
    }

    prevMs = sampleMs;
  }

  const first = transitions[0] ?? null;

  return {
    atSunrise: {
      index: startIdx,
      name: startLabel.en,
      nameTa: startLabel.ta,
    },
    endIso: first?.endIso ?? null,
    endLocal: first?.endLocal ?? null,
    next: first
      ? {
          index: first.nextIndex,
          name: first.nextName,
          nameTa: first.nextNameTa,
        }
      : null,
    transitions,
    isRepeated: transitions.length === 0,
    hasSkipped: transitions.length >= 2,
  };
}

export function computeDailyPanchangam(params: {
  targetDateLocal: string;
  latitude: number;
  longitude: number;
  timezone: string;
  ayanamsaType: "lahiri" | "raman" | "kp";
  place?: string;
}): ChartPayload["panchang"] {
  const {
    targetDateLocal,
    latitude,
    longitude,
    timezone,
    ayanamsaType,
    place,
  } = params;

  const midnightUtcIso = localToUtcIso(targetDateLocal, "00:00", timezone);
  const midnightDate = new Date(midnightUtcIso);
  const observer = new Astronomy.Observer(latitude, longitude, 0);

  const rise = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    observer,
    +1,
    midnightDate,
    1.5
  );
  const set = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    observer,
    -1,
    rise ? rise.date : midnightDate,
    1.5
  );

  const sunriseDate =
    rise?.date ?? new Date(midnightDate.getTime() + 6.5 * 3600000);
  const sunsetDate =
    set?.date ?? new Date(midnightDate.getTime() + 18 * 3600000);

  const nextDayIso = addCalendarDays(targetDateLocal, 1);
  const nextMidnightDate = new Date(localToUtcIso(nextDayIso, "00:00", timezone));
  const nextRise = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    observer,
    +1,
    nextMidnightDate,
    1.5
  );
  const nextSunriseDate =
    nextRise?.date ?? new Date(sunriseDate.getTime() + 24 * 3600000);

  const dayDurationMs = sunsetDate.getTime() - sunriseDate.getTime();
  const eighthMs = dayDurationMs / 8;

  // Vara (weekday) strictly counted from sunrise.
  const weekdayStr = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
  }).format(sunriseDate);
  const weekdayMap: Record<string, { idx: number; en: string; ta: string }> = {
    Sun: { idx: 0, en: "Sunday (Ravi-vara)", ta: "ஞாயிற்றுக்கிழமை" },
    Mon: { idx: 1, en: "Monday (Soma-vara)", ta: "திங்கட்கிழமை" },
    Tue: { idx: 2, en: "Tuesday (Mangala-vara)", ta: "செவ்வாய்க்கிழமை" },
    Wed: { idx: 3, en: "Wednesday (Budha-vara)", ta: "புதன்கிழமை" },
    Thu: { idx: 4, en: "Thursday (Guru-vara)", ta: "வியாழக்கிழமை" },
    Fri: { idx: 5, en: "Friday (Shukra-vara)", ta: "வெள்ளிக்கிழமை" },
    Sat: { idx: 6, en: "Saturday (Shani-vara)", ta: "சனிக்கிழமை" },
  };
  const vara = weekdayMap[weekdayStr] ?? weekdayMap.Sun;

  // Traditional 8-part daytime slots (1-based: 1..8, Sun=0..Sat=6)
  const RAHU_SLOT = [8, 2, 7, 5, 6, 4, 3];
  const YAMA_SLOT = [5, 4, 3, 2, 1, 7, 6];
  const GULIKA_SLOT = [7, 6, 5, 4, 3, 2, 1];
  const AMRITA_SLOT = [4, 6, 2, 3, 5, 1, 7];

  const slotWindow = (slot1Based: number) => {
    const start = new Date(sunriseDate.getTime() + (slot1Based - 1) * eighthMs);
    const end = new Date(start.getTime() + eighthMs);
    return {
      startLocal: formatRoundedLocalHHMM(start, timezone),
      endLocal: formatRoundedLocalHHMM(end, timezone),
    };
  };

  const rahuWin = slotWindow(RAHU_SLOT[vara.idx]);
  const yamaWin = slotWindow(YAMA_SLOT[vara.idx]);
  const gulikaWin = slotWindow(GULIKA_SLOT[vara.idx]);
  const amritaWin = slotWindow(AMRITA_SLOT[vara.idx]);

  const solarNoonMs = sunriseDate.getTime() + dayDurationMs / 2;
  const muhurtaMs = dayDurationMs / 15;
  const abhijitStart = new Date(solarNoonMs - muhurtaMs / 2);
  const abhijitEnd = new Date(solarNoonMs + muhurtaMs / 2);

  const brahmaStart = new Date(sunriseDate.getTime() - 96 * 60000);
  const brahmaEnd = new Date(sunriseDate.getTime() - 48 * 60000);

  const DUR_SLOTS = [14, 9, 4, 8, 6, 4, 1];
  const durSlot = DUR_SLOTS[vara.idx] ?? 1;
  const durStart = new Date(sunriseDate.getTime() + (durSlot - 1) * muhurtaMs);
  const durEnd = new Date(
    sunriseDate.getTime() + (vara.idx === 6 ? 2 : durSlot) * muhurtaMs
  );

  const isWednesday = vara.idx === 3;
  const shubhaChogSlot = ((vara.idx + 1) % 7) + 1;
  const chogWin = slotWindow(shubhaChogSlot);

  const windows: MuhurtaWindow[] = [
    {
      id: "abhijit",
      label: isWednesday ? "Abhijit (Avoid Wed)" : "Abhijit Muhurta",
      labelTa: isWednesday ? "அபிஜித் (புதன் தவிர்க்க)" : "அபிஜித் முகூர்த்தம்",
      kind: isWednesday ? "ashubha" : "shubha",
      startLocal: formatRoundedLocalHHMM(abhijitStart, timezone),
      endLocal: formatRoundedLocalHHMM(abhijitEnd, timezone),
      descriptionEn: isWednesday
        ? "On Wednesdays, midday Abhijit overlaps with Dur Muhurta and is traditionally avoided for new starts."
        : "Highly auspicious midday window for new beginnings, investments, and key initiatives.",
      descriptionTa: isWednesday
        ? "புதன்கிழமை நண்பகல் அபிஜித் நேரம் துர்முகூர்த்தத்துடன் இணைவதால் புதிய தொடக்கங்களுக்குத் தவிர்க்கவும்."
        : "புதிய முயற்சிகள், முதலீடுகள் மற்றும் முக்கியத் தொடக்கங்களுக்கு மிகவும் உகந்த நண்பகல் நேரம்.",
    },
    {
      id: "amrita",
      label: "Amrita Kaal",
      labelTa: "அமிர்த காலம்",
      kind: "shubha",
      startLocal: amritaWin.startLocal,
      endLocal: amritaWin.endLocal,
      descriptionEn:
        "Prosperous & fruitful period ideal for spiritual practice, agreements, and consultations.",
      descriptionTa:
        "சுப காரியங்கள், ஆன்மீக வழிபாடு மற்றும் ஆலோசனைகளுக்கு நன்மை தரும் நேரம்.",
    },
    {
      id: "brahma",
      label: "Brahma Muhurta",
      labelTa: "பிரம்ம முகூர்த்தம்",
      kind: "shubha",
      startLocal: formatRoundedLocalHHMM(brahmaStart, timezone),
      endLocal: formatRoundedLocalHHMM(brahmaEnd, timezone),
      descriptionEn:
        "Pre-dawn clarity window ideal for meditation, study, planning, and deep focus.",
      descriptionTa:
        "தியானம், கல்வி, திட்டமிடல் மற்றும் மன ஒருமைப்பாட்டிற்குச் சிறந்த அதிகாலை நேரம்.",
    },
    {
      id: "choghadiya",
      label: "Shubha Hora / Choghadiya",
      labelTa: "சுப ஓரை",
      kind: "shubha",
      startLocal: chogWin.startLocal,
      endLocal: chogWin.endLocal,
      descriptionEn:
        "Smooth flow favourable for communication, mentoring, and creative work.",
      descriptionTa:
        "தகவல் பரிமாற்றம், ஆலோசனை மற்றும் ஆக்கப்பூர்வ பணிகளுக்கு உகந்த நேரம்.",
    },
    {
      id: "rahu-kaal",
      label: "Rahu Kaal",
      labelTa: "ராகு காலம்",
      kind: "ashubha",
      startLocal: rahuWin.startLocal,
      endLocal: rahuWin.endLocal,
      descriptionEn:
        "Avoid major initiatives, signing binding contracts, or launching new ventures.",
      descriptionTa:
        "புதிய ஒப்பந்தங்கள், முக்கியப் பயணங்கள் மற்றும் புதிய முயற்சிகளைத் தவிர்க்கவும்.",
    },
    {
      id: "yamaganda",
      label: "Yamaganda Kaal",
      labelTa: "எமகண்டம்",
      kind: "ashubha",
      startLocal: yamaWin.startLocal,
      endLocal: yamaWin.endLocal,
      descriptionEn:
        "Postpone new commencements; suitable for routine maintenance and completion.",
      descriptionTa:
        "புதிய செயல்களைத் தொடங்குவதைத் தவிர்த்து வழக்கமான பணிகளைச் செய்யலாம்.",
    },
    {
      id: "gulika",
      label: "Gulika Kaal",
      labelTa: "குளிகை காலம்",
      kind: "ashubha",
      startLocal: gulikaWin.startLocal,
      endLocal: gulikaWin.endLocal,
      descriptionEn:
        "Repetitive influence; avoid initiating debt or tasks you do not want repeated.",
      descriptionTa:
        "கடன் வாங்குதல் அல்லது மீண்டும் வரக்கூடாத செயல்களைத் தவிர்க்கவும்.",
    },
    {
      id: "dur-muhurta",
      label: "Dur Muhurta",
      labelTa: "துர்முகூர்த்தம்",
      kind: "ashubha",
      startLocal: formatRoundedLocalHHMM(durStart, timezone),
      endLocal: formatRoundedLocalHHMM(durEnd, timezone),
      descriptionEn:
        "Potential friction in hasty conversations; handle discussions with patience.",
      descriptionTa:
        "பேச்சுவார்த்தைகளில் பொறுமை கடைப்பிடித்து நிதானமாகச் செயல்படவும்.",
    },
  ];

  // Pre-compute 5 shared Sun+Moon samples across the sunrise-to-next-sunrise day (0h, 6h, 12h, 18h, ~24h).
  // Reuses ayanamsa for the 24h span (<0.001° drift) and cuts ~384 ephemeris calls down to ~5.
  const startMs = sunriseDate.getTime();
  const endMs = nextSunriseDate.getTime();
  const sunriseAyan = computeAyanamsaDeg(Astronomy.MakeTime(sunriseDate), ayanamsaType);
  const fastSunMoonAt = (ms: number) => {
    const t = Astronomy.MakeTime(new Date(ms));
    return {
      sunSid: wrap360(getTropicalLongitude(Astronomy.Body.Sun, t) - sunriseAyan),
      moonSid: wrap360(getTropicalLongitude(Astronomy.Body.Moon, t) - sunriseAyan),
    };
  };

  const sampleStepMs = 6 * 3600 * 1000;
  const sharedSamples: Array<{ ms: number; sunSid: number; moonSid: number }> = [];
  for (let ms = startMs; ms < endMs; ms += sampleStepMs) {
    sharedSamples.push({ ms, ...fastSunMoonAt(ms) });
  }
  sharedSamples.push({ ms: endMs, ...fastSunMoonAt(endMs) });

  const tithiDetail = solveAngaTransitions({
    samples: sharedSamples.map((s) => ({ ms: s.ms, angle: wrap360(s.moonSid - s.sunSid) })),
    timezone,
    count: 30,
    spanDeg: 12,
    angleAt: (ms) => {
      const { sunSid, moonSid } = fastSunMoonAt(ms);
      return wrap360(moonSid - sunSid);
    },
    labelOf: (idx) => ({ en: TITHI_NAMES_EN[idx], ta: TITHI_NAMES_TA[idx] }),
  });

  const nakshatraDetail = solveAngaTransitions({
    samples: sharedSamples.map((s) => ({ ms: s.ms, angle: s.moonSid })),
    timezone,
    count: 27,
    spanDeg: 360 / 27,
    angleAt: (ms) => fastSunMoonAt(ms).moonSid,
    labelOf: (idx) => ({
      en: NAKSHATRA_NAMES_EN[idx],
      ta: NAKSHATRA_NAMES_TA[idx],
    }),
  });

  const yogaDetail = solveAngaTransitions({
    samples: sharedSamples.map((s) => ({ ms: s.ms, angle: wrap360(s.sunSid + s.moonSid) })),
    timezone,
    count: 27,
    spanDeg: 360 / 27,
    angleAt: (ms) => {
      const { sunSid, moonSid } = fastSunMoonAt(ms);
      return wrap360(sunSid + moonSid);
    },
    labelOf: (idx) => ({ en: YOGA_NAMES[idx][0], ta: YOGA_NAMES[idx][1] }),
  });

  const karanaDetail = solveAngaTransitions({
    samples: sharedSamples.map((s) => ({ ms: s.ms, angle: wrap360(s.moonSid - s.sunSid) })),
    timezone,
    count: 60,
    spanDeg: 6,
    angleAt: (ms) => {
      const { sunSid, moonSid } = fastSunMoonAt(ms);
      return wrap360(moonSid - sunSid);
    },
    labelOf: (idx) => {
      const pair = getKaranaPair(idx);
      return { en: pair[0], ta: pair[1] };
    },
  });

  const tamilDate = computeTamilDateFromSankranti(
    targetDateLocal,
    sunriseDate,
    sunsetDate,
    observer,
    timezone,
    ayanamsaType
  );

  const settings: PanchangSettings = {
    ayanamsa: ayanamsaType,
    ayanamsaLabel: AYANAMSA_LABELS[ayanamsaType],
    tradition: "Thirukanitha",
    sunriseDefinition: "Sun upper limb with atmospheric refraction (elev 0m)",
    tamilMonthRule:
      "Solar month starts on Sankranti day if before local sunset, else next day",
    place,
    timezone,
    latitude,
    longitude,
  };

  const auspiciousnessScore =
    72 +
    (tithiDetail.atSunrise.index % 5) * 3 +
    (vara.idx === 4 || vara.idx === 5 ? 6 : 0);

  return {
    dateLocal: targetDateLocal,
    varaEn: vara.en,
    varaTa: vara.ta,
    sunriseLocal: formatRoundedLocalHHMM(sunriseDate, timezone),
    sunsetLocal: formatRoundedLocalHHMM(sunsetDate, timezone),
    nextSunriseLocal: formatRoundedLocalHHMM(nextSunriseDate, timezone),
    tithi: tithiDetail.atSunrise.name,
    tithiTa: tithiDetail.atSunrise.nameTa,
    nakshatra: nakshatraDetail.atSunrise.name,
    nakshatraTa: nakshatraDetail.atSunrise.nameTa,
    yoga: yogaDetail.atSunrise.name,
    yogaTa: yogaDetail.atSunrise.nameTa,
    karana: karanaDetail.atSunrise.name,
    karanaTa: karanaDetail.atSunrise.nameTa,
    auspiciousnessScore: Math.min(96, auspiciousnessScore),
    tamilDate,
    angam: {
      tithi: tithiDetail,
      nakshatra: nakshatraDetail,
      yoga: yogaDetail,
      karana: karanaDetail,
    },
    rahuKalam: rahuWin,
    yamagandam: yamaWin,
    gulikai: gulikaWin,
    settings,
    windows,
  };
}
