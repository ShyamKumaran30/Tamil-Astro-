import * as Astronomy from "astronomy-engine";
import {
  GRAHA_LABELS,
  RASHI_ORDER,
  type RashiKey,
} from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type { ResolvedBirthInput } from "@/lib/astro/normalizeInput";
import { localToUtcIso } from "@/lib/astro/normalizeInput";
import {
  computeAyanamsaDeg,
  computeDailyPanchangam,
  getKaranaPair,
  getTropicalLongitude,
  NAKSHATRA_NAMES_EN as NAKSHATRA_NAMES,
  TAMIL_MONTHS,
  TITHI_NAMES_EN,
  TITHI_NAMES_TA,
  wrap360,
  YOGA_NAMES,
} from "@/lib/astro/panchangam";
import type {
  AntardashaPeriod,
  ChartPayload,
  DashaPeriod,
  DignityLevel,
  DoubleTransitWindow,
  GrahaKey,
  PlanetPosition,
} from "@/lib/astro/types";

const DASHA_SEQUENCE: Array<{ lord: GrahaKey; years: number }> = [
  { lord: "ketu", years: 7 },
  { lord: "venus", years: 20 },
  { lord: "sun", years: 6 },
  { lord: "moon", years: 10 },
  { lord: "mars", years: 7 },
  { lord: "rahu", years: 18 },
  { lord: "jupiter", years: 16 },
  { lord: "saturn", years: 19 },
  { lord: "mercury", years: 17 },
];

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

const EXALTATION_SIGN: Partial<Record<GrahaKey, RashiKey>> = {
  sun: "Mesha",
  moon: "Vrishabha",
  mars: "Makara",
  mercury: "Kanya",
  jupiter: "Karka",
  venus: "Meena",
  saturn: "Tula",
  rahu: "Vrishabha",
  ketu: "Vrishchika",
};

const DEBILITATION_SIGN: Partial<Record<GrahaKey, RashiKey>> = {
  sun: "Tula",
  moon: "Vrishchika",
  mars: "Karka",
  mercury: "Meena",
  jupiter: "Makara",
  venus: "Kanya",
  saturn: "Mesha",
  rahu: "Vrishchika",
  ketu: "Vrishabha",
};

const OWN_SIGNS: Partial<Record<GrahaKey, RashiKey[]>> = {
  sun: ["Simha"],
  moon: ["Karka"],
  mars: ["Mesha", "Vrishchika"],
  mercury: ["Mithuna", "Kanya"],
  jupiter: ["Dhanus", "Meena"],
  venus: ["Vrishabha", "Tula"],
  saturn: ["Makara", "Kumbha"],
  rahu: ["Kumbha"],
  ketu: ["Vrishchika"],
};

const NATURAL_FRIENDS: Record<GrahaKey, GrahaKey[]> = {
  sun: ["moon", "mars", "jupiter"],
  moon: ["sun", "mercury"],
  mars: ["sun", "moon", "jupiter"],
  mercury: ["sun", "venus"],
  jupiter: ["sun", "moon", "mars"],
  venus: ["mercury", "saturn"],
  saturn: ["mercury", "venus"],
  rahu: ["venus", "saturn", "mercury"],
  ketu: ["mars", "jupiter"],
};

const NATURAL_ENEMIES: Record<GrahaKey, GrahaKey[]> = {
  sun: ["venus", "saturn"],
  moon: [],
  mars: ["mercury"],
  mercury: ["moon"],
  jupiter: ["mercury", "venus"],
  venus: ["sun", "moon"],
  saturn: ["sun", "moon", "mars"],
  rahu: ["sun", "moon", "mars"],
  ketu: ["sun", "moon"],
};

function angularDiff(a: number, b: number): number {
  const d = Math.abs(wrap360(a) - wrap360(b));
  return d > 180 ? 360 - d : d;
}

function getMeanRahuTropical(time: Astronomy.AstroTime): number {
  const T = time.ut / 36525.0;
  const omega =
    125.0445479 -
    1934.1362891 * T +
    0.0020754 * T * T +
    (T * T * T) / 467441.0 -
    (T * T * T * T) / 60616000.0;
  return wrap360(omega);
}

function getTrueRahuTropical(time: Astronomy.AstroTime): number {
  // Compute instantaneous Moon orbital normal in ecliptic coordinates from r x v
  const dtDays = 1 / 1440; // 1 minute
  const t1 = Astronomy.MakeTime(new Date(time.date.getTime() - dtDays * 86400000));
  const t2 = Astronomy.MakeTime(new Date(time.date.getTime() + dtDays * 86400000));

  const p1 = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, t1, false));
  const p2 = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, t2, false));
  const p0 = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, time, false));

  // Ecliptic Cartesian components from EclipticCoordinates (vec field is equ, elon/elat give ecliptic)
  const toEclCartesian = (ecl: Astronomy.EclipticCoordinates) => {
    const lon = (ecl.elon * Math.PI) / 180;
    const lat = (ecl.elat * Math.PI) / 180;
    return {
      x: Math.cos(lat) * Math.cos(lon),
      y: Math.cos(lat) * Math.sin(lon),
      z: Math.sin(lat),
    };
  };

  const r0 = toEclCartesian(p0);
  const r1 = toEclCartesian(p1);
  const r2 = toEclCartesian(p2);
  const v = { x: r2.x - r1.x, y: r2.y - r1.y, z: r2.z - r1.z };

  // Angular momentum vector h = r0 x v
  const hx = r0.y * v.z - r0.z * v.y;
  const hy = r0.z * v.x - r0.x * v.z;

  // Ascending node n = z_hat x h = (-hy, hx, 0)
  const ascNodeRad = Math.atan2(hx, -hy);
  return wrap360((ascNodeRad * 180) / Math.PI);
}

function computeAscendantTropical(
  time: Astronomy.AstroTime,
  latitudeDeg: number,
  longitudeDeg: number
): number {
  const gastHours = Astronomy.SiderealTime(time);
  const ramcDeg = wrap360(gastHours * 15.0 + longitudeDeg);
  const ramcRad = (ramcDeg * Math.PI) / 180;
  const epsDeg = Astronomy.e_tilt(time).tobl;
  const epsRad = (epsDeg * Math.PI) / 180;
  const latRad = (latitudeDeg * Math.PI) / 180;

  // Standard eastern horizon ecliptic longitude formula
  const y = Math.cos(ramcRad);
  const x = -(
    Math.sin(ramcRad) * Math.cos(epsRad) +
    Math.tan(latRad) * Math.sin(epsRad)
  );
  return wrap360((Math.atan2(y, x) * 180) / Math.PI);
}

function toNavamshaRashi(siderealLon: number): RashiKey {
  const navIndex = Math.floor(wrap360(siderealLon) / (30 / 9)) % 12;
  return RASHI_ORDER[navIndex];
}

function toRashiInfo(siderealLon: number): {
  rashi: RashiKey;
  navamshaRashi: RashiKey;
  rashiIndex: number;
  degreeInSign: number;
  nakshatra: string;
  nakshatraIndex: number;
  pada: 1 | 2 | 3 | 4;
} {
  const lon = wrap360(siderealLon);
  const rashiIndex = Math.floor(lon / 30) % 12;
  const degreeInSign = lon % 30;
  const nakSpan = 360 / 27; // 13.333333...
  const padaSpan = 360 / 108; // 3.333333...
  const nakshatraIndex = Math.floor(lon / nakSpan) % 27;
  const pada = ((Math.floor((lon % nakSpan) / padaSpan) % 4) + 1) as 1 | 2 | 3 | 4;

  return {
    rashi: RASHI_ORDER[rashiIndex],
    navamshaRashi: toNavamshaRashi(lon),
    rashiIndex,
    degreeInSign,
    nakshatra: NAKSHATRA_NAMES[nakshatraIndex],
    nakshatraIndex,
    pada,
  };
}

function isMoolatrikona(graha: GrahaKey, rashi: RashiKey, degreeInSign: number): boolean {
  switch (graha) {
    case "sun":
      return rashi === "Simha" && degreeInSign <= 20;
    case "moon":
      return rashi === "Vrishabha" && degreeInSign >= 3 && degreeInSign <= 30;
    case "mars":
      return rashi === "Mesha" && degreeInSign <= 12;
    case "mercury":
      return rashi === "Kanya" && degreeInSign > 15 && degreeInSign <= 20;
    case "jupiter":
      return rashi === "Dhanus" && degreeInSign <= 10;
    case "venus":
      return rashi === "Tula" && degreeInSign <= 15;
    case "saturn":
      return rashi === "Kumbha" && degreeInSign <= 20;
    default:
      return false;
  }
}

function computeDignity(
  graha: GrahaKey,
  rashi: RashiKey,
  degreeInSign = 15
): DignityLevel {
  if (EXALTATION_SIGN[graha] === rashi) {
    // Moon 0..3° Vrishabha is Exalted, 3..30° is Moolatrikona; Mercury 0..15° Kanya is Exalted
    if (graha === "moon" && degreeInSign > 3) return "moolatrikona";
    if (graha === "mercury" && degreeInSign > 15 && degreeInSign <= 20) return "moolatrikona";
    if (graha === "mercury" && degreeInSign > 20) return "own";
    return "exalted";
  }
  if (DEBILITATION_SIGN[graha] === rashi) return "debilitated";
  if (isMoolatrikona(graha, rashi, degreeInSign)) return "moolatrikona";
  if (OWN_SIGNS[graha]?.includes(rashi)) return "own";

  const signLord = RASHI_LORDS[rashi];
  if (NATURAL_FRIENDS[graha].includes(signLord)) return "friendly";
  if (NATURAL_ENEMIES[graha].includes(signLord)) return "enemy";
  return "neutral";
}

function isCombustPlanet(
  graha: GrahaKey,
  lon: number,
  sunLon: number,
  isRetrograde: boolean
): boolean {
  if (graha === "sun" || graha === "rahu" || graha === "ketu") return false;
  const diff = angularDiff(lon, sunLon);
  switch (graha) {
    case "moon":
      return diff <= 12;
    case "mars":
      return diff <= 17;
    case "mercury":
      return diff <= (isRetrograde ? 12 : 14);
    case "jupiter":
      return diff <= 11;
    case "venus":
      return diff <= (isRetrograde ? 8 : 10);
    case "saturn":
      return diff <= 15;
    default:
      return false;
  }
}

function computePlanetPositions(
  date: Date,
  ayanamsaType: "lahiri" | "raman" | "kp",
  nodeType: "true" | "mean",
  lagnaRashiIndex: number,
  locale: AstroLocale
): { positions: PlanetPosition[]; ayanamsaDeg: number } {
  const time = Astronomy.MakeTime(date);
  const dtMs = 6 * 3600 * 1000;
  const tBefore = Astronomy.MakeTime(new Date(date.getTime() - dtMs));
  const tAfter = Astronomy.MakeTime(new Date(date.getTime() + dtMs));

  const ayanamsaDeg = computeAyanamsaDeg(time, ayanamsaType);

  const bodies: Array<{ graha: GrahaKey; body: Astronomy.Body }> = [
    { graha: "sun", body: Astronomy.Body.Sun },
    { graha: "moon", body: Astronomy.Body.Moon },
    { graha: "mars", body: Astronomy.Body.Mars },
    { graha: "mercury", body: Astronomy.Body.Mercury },
    { graha: "jupiter", body: Astronomy.Body.Jupiter },
    { graha: "venus", body: Astronomy.Body.Venus },
    { graha: "saturn", body: Astronomy.Body.Saturn },
  ];

  const sunSidereal = wrap360(
    getTropicalLongitude(Astronomy.Body.Sun, time) - ayanamsaDeg
  );

  const positions: PlanetPosition[] = bodies.map(({ graha, body }) => {
    const tropNow = getTropicalLongitude(body, time);
    const sidNow = wrap360(tropNow - ayanamsaDeg);

    let isRetrograde = false;
    if (graha !== "sun" && graha !== "moon") {
      const tropPrev = getTropicalLongitude(body, tBefore);
      const tropNext = getTropicalLongitude(body, tAfter);
      const delta = ((tropNext - tropPrev + 540) % 360) - 180;
      isRetrograde = delta < 0;
    }

    const info = toRashiInfo(sidNow);
    const house = ((info.rashiIndex - lagnaRashiIndex + 12) % 12) + 1;

    return {
      graha,
      displayName: GRAHA_LABELS[graha][locale],
      rashi: info.rashi,
      navamshaRashi: info.navamshaRashi,
      house,
      degreeInSign: Number(info.degreeInSign.toFixed(4)),
      siderealLongitude: Number(sidNow.toFixed(4)),
      nakshatra: info.nakshatra,
      pada: info.pada,
      isRetrograde,
      isCombust: isCombustPlanet(graha, sidNow, sunSidereal, isRetrograde),
      dignity: computeDignity(graha, info.rashi, info.degreeInSign),
    };
  });

  const rahuTrop =
    nodeType === "true"
      ? getTrueRahuTropical(time)
      : getMeanRahuTropical(time);
  const rahuSid = wrap360(rahuTrop - ayanamsaDeg);
  const ketuSid = wrap360(rahuSid + 180);

  for (const [graha, lon] of [
    ["rahu", rahuSid],
    ["ketu", ketuSid],
  ] as const) {
    const info = toRashiInfo(lon);
    const house = ((info.rashiIndex - lagnaRashiIndex + 12) % 12) + 1;
    positions.push({
      graha,
      displayName: GRAHA_LABELS[graha][locale],
      rashi: info.rashi,
      navamshaRashi: info.navamshaRashi,
      house,
      degreeInSign: Number(info.degreeInSign.toFixed(4)),
      siderealLongitude: Number(lon.toFixed(4)),
      nakshatra: info.nakshatra,
      pada: info.pada,
      isRetrograde: true,
      isCombust: false,
      dignity: computeDignity(graha, info.rashi, info.degreeInSign),
    });
  }

  return { positions, ayanamsaDeg };
}

function computeVimshottariDashas(
  birthDate: Date,
  moonSiderealLon: number,
  referenceDate: Date
): { janmaDasha: GrahaKey; dashas: DashaPeriod[] } {
  const nakSpan = 360 / 27;
  const nakIndex = Math.floor(moonSiderealLon / nakSpan) % 27;
  const fracElapsed = (moonSiderealLon % nakSpan) / nakSpan;
  const fracRemaining = 1 - fracElapsed;

  const startSeqIndex = nakIndex % 9;
  const janmaDasha = DASHA_SEQUENCE[startSeqIndex].lord;
  const YEAR_MS = 365.25 * 86400 * 1000;

  const dashas: DashaPeriod[] = [];
  const birthMs = birthDate.getTime();
  let cursorMs = birthMs;
  const refMs = referenceDate.getTime();

  for (let i = 0; i < 9; i++) {
    const seq = DASHA_SEQUENCE[(startSeqIndex + i) % 9];
    const fullMahaYears = seq.years;
    const durationYears = i === 0 ? fullMahaYears * fracRemaining : fullMahaYears;
    const startMs = cursorMs;
    const endMs = startMs + durationYears * YEAR_MS;
    cursorMs = endMs;

    const isActive = refMs >= startMs && refMs < endMs;
    const progressPercent =
      refMs >= endMs
        ? 100
        : refMs <= startMs
          ? 0
          : Math.round(((refMs - startMs) / (endMs - startMs)) * 100);

    // Parashari Antardasha: first Mahadasha starts virtually before birth,
    // so each Antardasha has its FULL duration rather than scaled down.
    const mahaSeqIdx = (startSeqIndex + i) % 9;
    let antarCursor =
      i === 0 ? birthMs - fracElapsed * fullMahaYears * YEAR_MS : startMs;
    const antardashas: AntardashaPeriod[] = [];

    for (let j = 0; j < 9; j++) {
      const antarSeq = DASHA_SEQUENCE[(mahaSeqIdx + j) % 9];
      const antarYears = (fullMahaYears * antarSeq.years) / 120;
      const aStartRaw = antarCursor;
      const aEnd = aStartRaw + antarYears * YEAR_MS;
      antarCursor = aEnd;

      // Skip Antardashas that ended completely before birth
      if (aEnd <= birthMs) continue;
      const aStart = Math.max(aStartRaw, birthMs);
      const actualMonths = ((aEnd - aStart) / YEAR_MS) * 12;

      antardashas.push({
        lord: antarSeq.lord,
        startIso: new Date(aStart).toISOString().slice(0, 10),
        endIso: new Date(aEnd).toISOString().slice(0, 10),
        durationMonths: Number(actualMonths.toFixed(1)),
        isActive: refMs >= aStart && refMs < aEnd,
      });
    }

    dashas.push({
      lord: seq.lord,
      startIso: new Date(startMs).toISOString().slice(0, 10),
      endIso: new Date(endMs).toISOString().slice(0, 10),
      durationYears: Number(durationYears.toFixed(1)),
      isActive,
      progressPercent,
      antardashas,
    });
  }

  return { janmaDasha, dashas };
}

function computeDashaBalanceAtBirth(
  janmaDasha: GrahaKey,
  moonSiderealLon: number
): { lord: GrahaKey; years: number; months: number; days: number } {
  const nakSpan = 360 / 27;
  const fracElapsed = (moonSiderealLon % nakSpan) / nakSpan;
  const fracRemaining = 1 - fracElapsed;
  const totalYears =
    (DASHA_SEQUENCE.find((d) => d.lord === janmaDasha)?.years ?? 10) *
    fracRemaining;

  const years = Math.floor(totalYears);
  const remMonths = (totalYears - years) * 12;
  const months = Math.floor(remMonths);
  const days = Math.round((remMonths - months) * 30);

  if (days >= 30) {
    return { lord: janmaDasha, years, months: months + 1, days: 0 };
  }
  return { lord: janmaDasha, years, months, days };
}

function computeBirthPanchang(
  birthDate: Date,
  sunSiderealLon: number,
  moonSiderealLon: number,
  sunRashi: RashiKey,
  timezone: string,
  latitude: number,
  longitude: number
): NonNullable<ChartPayload["core"]["birthPanchang"]> {
  // Vedic weekday starts at sunrise; if birth is before sunrise, use previous calendar weekday
  const localDateStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(birthDate);

  const observer = new Astronomy.Observer(latitude, longitude, 0);
  const midnightDate = new Date(localToUtcIso(localDateStr, "00:00", timezone));
  const rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, midnightDate, 1.5);
  const sunriseMs = rise?.date.getTime() ?? midnightDate.getTime() + 6.5 * 3600000;

  const effectiveDateForVara =
    birthDate.getTime() < sunriseMs
      ? new Date(birthDate.getTime() - 12 * 3600000)
      : birthDate;

  const weekdayStr = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
  }).format(effectiveDateForVara);
  const weekdayMap: Record<string, { en: string; ta: string }> = {
    Sun: { en: "Sunday (Ravi-vara)", ta: "ஞாயிறு" },
    Mon: { en: "Monday (Soma-vara)", ta: "திங்கள்" },
    Tue: { en: "Tuesday (Mangala-vara)", ta: "செவ்வாய்" },
    Wed: { en: "Wednesday (Budha-vara)", ta: "புதன்" },
    Thu: { en: "Thursday (Guru-vara)", ta: "வியாழன்" },
    Fri: { en: "Friday (Shukra-vara)", ta: "வெள்ளி" },
    Sat: { en: "Saturday (Shani-vara)", ta: "சனி" },
  };
  const vara = weekdayMap[weekdayStr] ?? weekdayMap.Sun;

  const elongation = wrap360(moonSiderealLon - sunSiderealLon);
  const tithiIdx = Math.floor(elongation / 12) % 30;
  const yogaIdx = Math.floor(wrap360(sunSiderealLon + moonSiderealLon) / (360 / 27)) % 27;
  const halfTithi = Math.floor(elongation / 6) % 60;
  const karanaPair = getKaranaPair(halfTithi);

  return {
    tamilMonthEn: TAMIL_MONTHS[sunRashi].en,
    tamilMonthTa: TAMIL_MONTHS[sunRashi].ta,
    varaEn: vara.en,
    varaTa: vara.ta,
    tithiEn: TITHI_NAMES_EN[tithiIdx],
    tithiTa: TITHI_NAMES_TA[tithiIdx],
    yogaEn: YOGA_NAMES[yogaIdx][0],
    yogaTa: YOGA_NAMES[yogaIdx][1],
    karanaEn: karanaPair[0],
    karanaTa: karanaPair[1],
  };
}

function jupiterAspects(fromIdx: number, targetIdx: number): boolean {
  const diff = ((targetIdx - fromIdx + 12) % 12) + 1;
  return diff === 1 || diff === 5 || diff === 7 || diff === 9;
}

function saturnAspects(fromIdx: number, targetIdx: number): boolean {
  const diff = ((targetIdx - fromIdx + 12) % 12) + 1;
  return diff === 1 || diff === 3 || diff === 7 || diff === 10;
}

// True JPL astronomical Guru-Shani Double Transit (இரட்டைப் பெயர்ச்சி) scanner across ages 18..45
function computeMarriageDoubleTransits(
  birthDate: Date,
  seventhHouseIdx: number,
  seventhLordIdx: number,
  ayanamsaType: "lahiri" | "raman" | "kp"
): DoubleTransitWindow[] {
  const windows: DoubleTransitWindow[] = [];
  const YEAR_MS = 365.25 * 86400 * 1000;
  const STEP_MONTHS = 3;
  let current: DoubleTransitWindow | null = null;

  for (let monthOffset = 18 * 12; monthOffset <= 45 * 12; monthOffset += STEP_MONTHS) {
    const sampleAge = monthOffset / 12;
    const sampleDate = new Date(birthDate.getTime() + sampleAge * YEAR_MS);
    const t = Astronomy.MakeTime(sampleDate);
    const ayan = computeAyanamsaDeg(t, ayanamsaType);

    const jupSid = wrap360(getTropicalLongitude(Astronomy.Body.Jupiter, t) - ayan);
    const satSid = wrap360(getTropicalLongitude(Astronomy.Body.Saturn, t) - ayan);
    const jupIdx = Math.floor(jupSid / 30) % 12;
    const satIdx = Math.floor(satSid / 30) % 12;

    const hits7thHouse =
      jupiterAspects(jupIdx, seventhHouseIdx) && saturnAspects(satIdx, seventhHouseIdx);
    const hits7thLord =
      jupiterAspects(jupIdx, seventhLordIdx) && saturnAspects(satIdx, seventhLordIdx);

    if (hits7thHouse || hits7thLord) {
      const iso = sampleDate.toISOString().slice(0, 10);
      const yr = sampleDate.getUTCFullYear();
      const endAge = Number((sampleAge + STEP_MONTHS / 12).toFixed(1));
      const endDate = new Date(birthDate.getTime() + endAge * YEAR_MS);
      const endIso = endDate.toISOString().slice(0, 10);
      const endYr = endDate.getUTCFullYear();

      if (
        current &&
        sampleAge - current.endAge <= 0.3 &&
        current.saturnRashi === RASHI_ORDER[satIdx] &&
        current.jupiterRashi === RASHI_ORDER[jupIdx]
      ) {
        current.endAge = endAge;
        current.endIso = endIso;
        current.endYear = endYr;
        current.targets7thHouse = current.targets7thHouse || hits7thHouse;
        current.targets7thLord = current.targets7thLord || hits7thLord;
      } else {
        if (current) windows.push(current);
        current = {
          startAge: Number(sampleAge.toFixed(1)),
          endAge,
          startYear: yr,
          endYear: endYr,
          startIso: iso,
          endIso,
          jupiterRashi: RASHI_ORDER[jupIdx],
          saturnRashi: RASHI_ORDER[satIdx],
          targets7thHouse: hits7thHouse,
          targets7thLord: hits7thLord,
        };
      }
    } else if (current) {
      windows.push(current);
      current = null;
    }
  }
  if (current) windows.push(current);
  return windows;
}

/**
 * Fast Moon-only sidereal lookup (< 0.2 ms) for Porutham matching and birth-time uncertainty checks,
 * avoiding full chart + Panchangam + 27-year Double Transit computation on Cloudflare Workers.
 */
export function computeMoonStarQuick(
  birthUtcIso: string,
  ayanamsaType: "lahiri" | "raman" | "kp" = "lahiri"
): {
  rashi: RashiKey;
  degreeInSign: number;
  nakshatra: string;
  pada: 1 | 2 | 3 | 4;
  siderealLongitude: number;
} {
  const time = Astronomy.MakeTime(new Date(birthUtcIso));
  const ayan = computeAyanamsaDeg(time, ayanamsaType);
  const moonSid = wrap360(getTropicalLongitude(Astronomy.Body.Moon, time) - ayan);
  const info = toRashiInfo(moonSid);
  return {
    rashi: info.rashi,
    degreeInSign: Number(info.degreeInSign.toFixed(2)),
    nakshatra: info.nakshatra,
    pada: info.pada,
    siderealLongitude: Number(moonSid.toFixed(4)),
  };
}

export function computeVedicChart(
  input: ResolvedBirthInput,
  locale: AstroLocale,
  engineVersion: string
): ChartPayload {
  const birthDate = new Date(input.birthUtcIso);
  const birthTime = Astronomy.MakeTime(birthDate);
  const ayanamsaDeg = computeAyanamsaDeg(birthTime, input.ayanamsa);

  const lagnaTrop = computeAscendantTropical(
    birthTime,
    input.latitude,
    input.longitude
  );
  const lagnaSid = wrap360(lagnaTrop - ayanamsaDeg);
  const lagnaInfo = toRashiInfo(lagnaSid);

  const { positions: natalPlanets } = computePlanetPositions(
    birthDate,
    input.ayanamsa,
    input.nodeType,
    lagnaInfo.rashiIndex,
    locale
  );

  const moonPlanet = natalPlanets.find((p) => p.graha === "moon")!;
  const sunPlanet = natalPlanets.find((p) => p.graha === "sun")!;
  const marsPlanet = natalPlanets.find((p) => p.graha === "mars")!;
  const rahuPlanet = natalPlanets.find((p) => p.graha === "rahu")!;
  const ketuPlanet = natalPlanets.find((p) => p.graha === "ketu")!;

  const targetDate = new Date(
    localToUtcIso(input.targetDateLocal, "12:00", input.timezone)
  );
  const { janmaDasha, dashas } = computeVimshottariDashas(
    birthDate,
    moonPlanet.siderealLongitude,
    targetDate
  );

  const { positions: transitPlanets } = computePlanetPositions(
    targetDate,
    input.ayanamsa,
    input.nodeType,
    lagnaInfo.rashiIndex,
    locale
  );

  const transitSaturn = transitPlanets.find((p) => p.graha === "saturn")!;
  const moonIdx = RASHI_ORDER.indexOf(moonPlanet.rashi);
  const satIdx = RASHI_ORDER.indexOf(transitSaturn.rashi);
  const satHouseFromMoon = ((satIdx - moonIdx + 12) % 12) + 1;
  const sadeSatiStatus =
    satHouseFromMoon === 12
      ? "rising"
      : satHouseFromMoon === 1
        ? "peak"
        : satHouseFromMoon === 2
          ? "setting"
          : "none";

  const panchang = computeDailyPanchangam({
    targetDateLocal: input.targetDateLocal,
    latitude: input.latitude,
    longitude: input.longitude,
    timezone: input.timezone,
    ayanamsaType: input.ayanamsa,
    place: `${input.place}, ${input.country}`,
  });

  const seventhHouseIdx = (lagnaInfo.rashiIndex + 6) % 12;
  const seventhHouseRashi = RASHI_ORDER[seventhHouseIdx];
  const seventhLord = RASHI_LORDS[seventhHouseRashi];
  const seventhLordPlanet = natalPlanets.find((p) => p.graha === seventhLord);
  const seventhLordIdx = seventhLordPlanet
    ? RASHI_ORDER.indexOf(seventhLordPlanet.rashi)
    : seventhHouseIdx;
  const marriageDoubleTransits = computeMarriageDoubleTransits(
    birthDate,
    seventhHouseIdx,
    seventhLordIdx,
    input.ayanamsa
  );

  // Manglik check (Mars in 1, 2, 4, 7, 8, 12 from Lagna)
  const manglik = [1, 2, 4, 7, 8, 12].includes(marsPlanet.house);

  // Kaal Sarpa check (all 7 visible planets on one side of Rahu-Ketu axis)
  const visibleLons = natalPlanets
    .filter((p) => p.graha !== "rahu" && p.graha !== "ketu")
    .map((p) => p.siderealLongitude);
  const rahuLon = rahuPlanet.siderealLongitude;
  const ketuLon = ketuPlanet.siderealLongitude;
  const allOnArc1 = visibleLons.every(
    (l) => wrap360(l - rahuLon) < wrap360(ketuLon - rahuLon)
  );
  const allOnArc2 = visibleLons.every(
    (l) => wrap360(l - ketuLon) < wrap360(rahuLon - ketuLon)
  );
  const kaalSarpa = allOnArc1 || allOnArc2;

  const notes: string[] = [];
  const notesTa: string[] = [];
  if (lagnaInfo.degreeInSign < 1.5 || lagnaInfo.degreeInSign > 28.5) {
    notes.push("Lagna is close to a Rashi boundary; exact birth time is essential.");
    notesTa.push("லக்னம் ராசி எல்லையில் உள்ளதால் துல்லியமான பிறப்பு நேரம் அவசியம்.");
  }
  if (input.precision !== "exact") {
    notes.push("Birth time marked approximate/unknown — house placements are tentative.");
    notesTa.push("பிறப்பு நேரம் தோராயமானது என்பதால் பாவக பலன்கள் மாறுபடலாம்.");
  }

  return {
    meta: {
      name: input.name,
      gender: input.gender,
      birthDate: input.date,
      birthTime: input.time,
      birthPlace: input.place,
      birthCountry: input.country,
      provider: "Built-in JPL/Swiss Sidereal Engine",
      engineVersion,
      ayanamsa: input.ayanamsa,
      ayanamsaDegrees: Number(ayanamsaDeg.toFixed(4)),
      nodeType: input.nodeType,
      timezone: input.timezone,
      timePrecision: input.precision,
      computedAtUtc: new Date().toISOString(),
    },
    core: {
      lagna: {
        rashi: lagnaInfo.rashi,
        navamshaRashi: lagnaInfo.navamshaRashi,
        degreeInSign: Number(lagnaInfo.degreeInSign.toFixed(2)),
        siderealLongitude: Number(lagnaSid.toFixed(4)),
        nakshatra: lagnaInfo.nakshatra,
        pada: lagnaInfo.pada,
        lord: RASHI_LORDS[lagnaInfo.rashi],
      },
      rashi: {
        name: moonPlanet.rashi,
        degreeInSign: Number(moonPlanet.degreeInSign.toFixed(2)),
        lord: RASHI_LORDS[moonPlanet.rashi],
      },
      suryaRashi: {
        name: sunPlanet.rashi,
        nakshatra: sunPlanet.nakshatra,
        pada: sunPlanet.pada,
      },
      nakshatra: {
        name: moonPlanet.nakshatra,
        pada: moonPlanet.pada,
        lord: DASHA_SEQUENCE[moonPlanet.nakshatra ? NAKSHATRA_NAMES.indexOf(moonPlanet.nakshatra as (typeof NAKSHATRA_NAMES)[number]) % 9 : 0].lord,
      },
      janmaDasha,
      dashaBalanceAtBirth: computeDashaBalanceAtBirth(
        janmaDasha,
        moonPlanet.siderealLongitude
      ),
      birthPanchang: computeBirthPanchang(
        birthDate,
        sunPlanet.siderealLongitude,
        moonPlanet.siderealLongitude,
        sunPlanet.rashi,
        input.timezone,
        input.latitude,
        input.longitude
      ),
    },
    planets: natalPlanets,
    dashas,
    transits: {
      dateLocal: input.targetDateLocal,
      sadeSatiStatus,
      positions: transitPlanets,
    },
    marriageDoubleTransits,
    panchang,
    flags: {
      manglik,
      kaalSarpa,
      notes,
      notesTa,
    },
  };
}
