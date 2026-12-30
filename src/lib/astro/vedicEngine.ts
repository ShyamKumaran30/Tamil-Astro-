import * as Astronomy from "astronomy-engine";
import {
  GRAHA_LABELS,
  RASHI_ORDER,
  type RashiKey,
} from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type { ResolvedBirthInput } from "@/lib/astro/normalizeInput";
import { localToUtcIso } from "@/lib/astro/normalizeInput";
import type {
  AntardashaPeriod,
  ChartPayload,
  DashaPeriod,
  DignityLevel,
  DoubleTransitWindow,
  GrahaKey,
  MuhurtaWindow,
  PlanetPosition,
} from "@/lib/astro/types";

const NAKSHATRA_NAMES = [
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

const TITHI_NAMES_EN = [
  "Shukla Pratipada", "Shukla Dwitiya", "Shukla Tritiya", "Shukla Chaturthi", "Shukla Panchami",
  "Shukla Shashthi", "Shukla Saptami", "Shukla Ashtami", "Shukla Navami", "Shukla Dashami",
  "Shukla Ekadashi", "Shukla Dwadashi", "Shukla Trayodashi", "Shukla Chaturdashi", "Purnima",
  "Krishna Pratipada", "Krishna Dwitiya", "Krishna Tritiya", "Krishna Chaturthi", "Krishna Panchami",
  "Krishna Shashthi", "Krishna Saptami", "Krishna Ashtami", "Krishna Navami", "Krishna Dashami",
  "Krishna Ekadashi", "Krishna Dwadashi", "Krishna Trayodashi", "Krishna Chaturdashi", "Amavasya",
];

const TITHI_NAMES_TA = [
  "சுக்ல பிரதமை", "சுக்ல துதியை", "சுக்ல திருதியை", "சுக்ல சதுர்த்தி", "சுக்ல பஞ்சமி",
  "சுக்ல சஷ்டி", "சுக்ல சப்தமி", "சுக்ல அஷ்டமி", "சுக்ல நவமி", "சுக்ல தசமி",
  "சுக்ல ஏகாதசி", "சுக்ல துவாதசி", "சுக்ல திரயோதசி", "சுக்ல சதுர்த்தசி", "பௌர்ணமி",
  "கிருஷ்ண பிரதமை", "கிருஷ்ண துதியை", "கிருஷ்ண திருதியை", "கிருஷ்ண சதுர்த்தி", "கிருஷ்ண பஞ்சமி",
  "கிருஷ்ண சஷ்டி", "கிருஷ்ண சப்தமி", "கிருஷ்ண அஷ்டமி", "கிருஷ்ண நவமி", "கிருஷ்ண தசமி",
  "கிருஷ்ண ஏகாதசி", "கிருஷ்ண துவாதசி", "கிருஷ்ண திரயோதசி", "கிருஷ்ண சதுர்த்தசி", "அமாவாசை",
];

const YOGA_NAMES = [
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

const KARANA_CYCLE = [
  ["Bava", "பவம்"], ["Balava", "பாலவம்"], ["Kaulava", "கௌலவம்"],
  ["Taitila", "தைதுலம்"], ["Garaja", "கரசை"], ["Vanija", "வணிசை"], ["Vishti", "பத்திரை"],
];

function wrap360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function angularDiff(a: number, b: number): number {
  const d = Math.abs(wrap360(a) - wrap360(b));
  return d > 180 ? 360 - d : d;
}

function computeAyanamsaDeg(
  astroTime: Astronomy.AstroTime,
  type: "lahiri" | "raman" | "kp"
): number {
  // J2000.0 is ut = 0 in astronomy-engine
  const centuriesSinceJ2000 = astroTime.ut / 36525.0;
  // Precession in longitude ~5028.796195"/century = 1.3968878 deg/century
  const precessionDeg =
    1.3968878 * centuriesSinceJ2000 +
    0.0003086 * centuriesSinceJ2000 * centuriesSinceJ2000;

  if (type === "raman") {
    return 22.4602778 + precessionDeg;
  }
  if (type === "kp") {
    return 23.7586111 + precessionDeg;
  }
  // Lahiri (Chitra Paksha)
  return 23.8530556 + precessionDeg;
}

function getTropicalLongitude(body: Astronomy.Body, time: Astronomy.AstroTime): number {
  const vec = Astronomy.GeoVector(body, time, true);
  const ecl = Astronomy.Ecliptic(vec);
  return wrap360(ecl.elon);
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

function formatLocalHHMM(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function computePanchangAndMuhurta(
  targetDateLocal: string,
  latitude: number,
  longitude: number,
  timezone: string,
  ayanamsaType: "lahiri" | "raman" | "kp"
): ChartPayload["panchang"] {
  const midnightUtcIso = localToUtcIso(targetDateLocal, "00:00", timezone);
  const noonUtcIso = localToUtcIso(targetDateLocal, "12:00", timezone);
  const midnightDate = new Date(midnightUtcIso);
  const noonDate = new Date(noonUtcIso);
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

  const sunriseDate = rise?.date ?? new Date(midnightDate.getTime() + 6.5 * 3600000);
  const sunsetDate = set?.date ?? new Date(midnightDate.getTime() + 18 * 3600000);

  const dayDurationMs = sunsetDate.getTime() - sunriseDate.getTime();
  const eighthMs = dayDurationMs / 8;

  // Weekday (0=Sun..6=Sat) in target timezone
  const weekdayStr = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
  }).format(noonDate);
  const weekdayMap: Record<string, { idx: number; en: string; ta: string }> = {
    Sun: { idx: 0, en: "Sunday (Ravi-vara)", ta: "ஞாயிற்றுக்கிழமை" },
    Mon: { idx: 1, en: "Monday (Soma-vara)", ta: "திங்கட்கிழமை" },
    Tue: { idx: 2, en: "Tuesday (Mangala-vara)", ta: "செவ்வாய்க்கிழமை" },
    Wed: { idx: 3, en: "Wednesday (Budha-vara)", ta: "புதன்கிழமை" },
    Thu: { idx: 4, en: "Thursday (Guru-vara)", ta: "வியாழக்கிழமை" },
    Fri: { idx: 5, en: "Friday (Shukra-vara)", ta: "வெள்ளிக்கிழமை" },
    Sat: { idx: 6, en: "Saturday (Shani-vara)", ta: "சனிக்கிழமை" },
  };
  const vara = weekdayMap[weekdayStr] ?? weekdayMap.Sat;

  // Traditional 8-part daytime indices (1-based: 1..8)
  const RAHU_SLOT = [8, 2, 7, 5, 6, 4, 3];
  const YAMA_SLOT = [5, 4, 3, 2, 1, 7, 6];
  const GULIKA_SLOT = [7, 6, 5, 4, 3, 2, 1];
  const AMRITA_SLOT = [4, 6, 2, 3, 5, 1, 7];

  const slotWindow = (slot1Based: number) => {
    const start = new Date(sunriseDate.getTime() + (slot1Based - 1) * eighthMs);
    const end = new Date(start.getTime() + eighthMs);
    return {
      startLocal: formatLocalHHMM(start, timezone),
      endLocal: formatLocalHHMM(end, timezone),
    };
  };

  const solarNoonMs = sunriseDate.getTime() + dayDurationMs / 2;
  const muhurtaMs = dayDurationMs / 15; // 1 daytime muhurta (~48 min)
  const abhijitStart = new Date(solarNoonMs - muhurtaMs / 2);
  const abhijitEnd = new Date(solarNoonMs + muhurtaMs / 2);

  const brahmaStart = new Date(sunriseDate.getTime() - 96 * 60000);
  const brahmaEnd = new Date(sunriseDate.getTime() - 48 * 60000);

  // Classical weekday-based Dur Muhurta (1-based out of 15 daytime muhurtas: Sun=0..Sat=6)
  const DUR_SLOTS: number[] = [14, 9, 4, 8, 6, 4, 1];
  const durSlot = DUR_SLOTS[vara.idx] ?? 1;
  const durStart = new Date(sunriseDate.getTime() + (durSlot - 1) * muhurtaMs);
  const durEnd = new Date(
    sunriseDate.getTime() + (vara.idx === 6 ? 2 : durSlot) * muhurtaMs
  );

  const isWednesday = vara.idx === 3;
  const shubhaChogSlot = (vara.idx + 1) % 7 + 1;
  const rahuWin = slotWindow(RAHU_SLOT[vara.idx]);
  const yamaWin = slotWindow(YAMA_SLOT[vara.idx]);
  const gulikaWin = slotWindow(GULIKA_SLOT[vara.idx]);
  const amritaWin = slotWindow(AMRITA_SLOT[vara.idx]);
  const chogWin = slotWindow(shubhaChogSlot);

  const windows: MuhurtaWindow[] = [
    {
      id: "abhijit",
      label: isWednesday ? "Abhijit (Avoid Wed)" : "Abhijit Muhurta",
      labelTa: isWednesday ? "அபிஜித் (புதன் தவிர்க்க)" : "அபிஜித் முகூர்த்தம்",
      kind: isWednesday ? "ashubha" : "shubha",
      startLocal: formatLocalHHMM(abhijitStart, timezone),
      endLocal: formatLocalHHMM(abhijitEnd, timezone),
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
      descriptionEn: "Prosperous & fruitful period ideal for spiritual practice, agreements, and consultations.",
      descriptionTa: "சுப காரியங்கள், ஆன்மீக வழிபாடு மற்றும் ஆலோசனைகளுக்கு நன்மை தரும் நேரம்.",
    },
    {
      id: "brahma",
      label: "Brahma Muhurta",
      labelTa: "பிரம்ம முகூர்த்தம்",
      kind: "shubha",
      startLocal: formatLocalHHMM(brahmaStart, timezone),
      endLocal: formatLocalHHMM(brahmaEnd, timezone),
      descriptionEn: "Pre-dawn clarity window ideal for meditation, study, planning, and deep focus.",
      descriptionTa: "தியானம், கல்வி, திட்டமிடல் மற்றும் மன ஒருமைப்பாட்டிற்குச் சிறந்த அதிகாலை நேரம்.",
    },
    {
      id: "choghadiya",
      label: "Shubha Hora / Choghadiya",
      labelTa: "சுப ஓரை",
      kind: "shubha",
      startLocal: chogWin.startLocal,
      endLocal: chogWin.endLocal,
      descriptionEn: "Smooth flow favourable for communication, mentoring, and creative work.",
      descriptionTa: "தகவல் பரிமாற்றம், ஆலோசனை மற்றும் ஆக்கப்பூர்வ பணிகளுக்கு உகந்த நேரம்.",
    },
    {
      id: "rahu-kaal",
      label: "Rahu Kaal",
      labelTa: "ராகு காலம்",
      kind: "ashubha",
      startLocal: rahuWin.startLocal,
      endLocal: rahuWin.endLocal,
      descriptionEn: "Avoid major initiatives, signing binding contracts, or launching new ventures.",
      descriptionTa: "புதிய ஒப்பந்தங்கள், முக்கியப் பயணங்கள் மற்றும் புதிய முயற்சிகளைத் தவிர்க்கவும்.",
    },
    {
      id: "yamaganda",
      label: "Yamaganda Kaal",
      labelTa: "எமகண்டம்",
      kind: "ashubha",
      startLocal: yamaWin.startLocal,
      endLocal: yamaWin.endLocal,
      descriptionEn: "Postpone new commencements; suitable for routine maintenance and completion.",
      descriptionTa: "புதிய செயல்களைத் தொடங்குவதைத் தவிர்த்து வழக்கமான பணிகளைச் செய்யலாம்.",
    },
    {
      id: "gulika",
      label: "Gulika Kaal",
      labelTa: "குளிகை காலம்",
      kind: "ashubha",
      startLocal: gulikaWin.startLocal,
      endLocal: gulikaWin.endLocal,
      descriptionEn: "Repetitive influence; avoid initiating debt or tasks you do not want repeated.",
      descriptionTa: "கடன் வாங்குதல் அல்லது மீண்டும் வரக்கூடாத செயல்களைத் தவிர்க்கவும்.",
    },
    {
      id: "dur-muhurta",
      label: "Dur Muhurta",
      labelTa: "துர்முகூர்த்தம்",
      kind: "ashubha",
      startLocal: formatLocalHHMM(durStart, timezone),
      endLocal: formatLocalHHMM(durEnd, timezone),
      descriptionEn: "Potential friction in hasty conversations; handle discussions with patience.",
      descriptionTa: "பேச்சுவார்த்தைகளில் பொறுமை கடைப்பிடித்து நிதானமாகச் செயல்படவும்.",
    },
  ];

  // Tithi, Yoga, Karana anchored to Sunrise (standard Tamil & Vedic Panchang convention)
  const sunriseTime = Astronomy.MakeTime(sunriseDate);
  const ayan = computeAyanamsaDeg(sunriseTime, ayanamsaType);
  const sunSid = wrap360(getTropicalLongitude(Astronomy.Body.Sun, sunriseTime) - ayan);
  const moonSid = wrap360(getTropicalLongitude(Astronomy.Body.Moon, sunriseTime) - ayan);

  const elongation = wrap360(moonSid - sunSid);
  const tithiIdx = Math.floor(elongation / 12) % 30;
  const yogaIdx = Math.floor(wrap360(sunSid + moonSid) / (360 / 27)) % 27;
  const halfTithi = Math.floor(elongation / 6) % 60;
  const karanaPair =
    halfTithi === 0
      ? ["Kimstughna", "கிம்ஸ்துக்னம்"]
      : halfTithi >= 57
        ? [["Shakuni", "சகுனி"], ["Chatushpada", "சதுஷ்பாதம்"], ["Naga", "நாகம்"]][halfTithi - 57]
        : KARANA_CYCLE[(halfTithi - 1) % 7];

  const auspiciousnessScore = 72 + ((tithiIdx % 5) * 3) + (vara.idx === 4 || vara.idx === 5 ? 6 : 0);

  return {
    dateLocal: targetDateLocal,
    varaEn: vara.en,
    varaTa: vara.ta,
    sunriseLocal: formatLocalHHMM(sunriseDate, timezone),
    sunsetLocal: formatLocalHHMM(sunsetDate, timezone),
    tithi: TITHI_NAMES_EN[tithiIdx],
    tithiTa: TITHI_NAMES_TA[tithiIdx],
    yoga: YOGA_NAMES[yogaIdx][0],
    yogaTa: YOGA_NAMES[yogaIdx][1],
    karana: karanaPair[0],
    karanaTa: karanaPair[1],
    auspiciousnessScore: Math.min(96, auspiciousnessScore),
    windows,
  };
}

const TAMIL_MONTHS: Record<RashiKey, { en: string; ta: string }> = {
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
  const karanaPair =
    halfTithi === 0
      ? ["Kimstughna", "கிம்ஸ்துக்னம்"]
      : halfTithi >= 57
        ? [["Shakuni", "சகுனி"], ["Chatushpada", "சதுஷ்பாதம்"], ["Naga", "நாகம்"]][halfTithi - 57]
        : KARANA_CYCLE[(halfTithi - 1) % 7];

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

  const panchang = computePanchangAndMuhurta(
    input.targetDateLocal,
    input.latitude,
    input.longitude,
    input.timezone,
    input.ayanamsa
  );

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
