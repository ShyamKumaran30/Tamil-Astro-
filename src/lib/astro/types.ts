import type { RashiKey } from "@/lib/astro/i18n";

export type GrahaKey =
  | "sun"
  | "moon"
  | "mars"
  | "mercury"
  | "jupiter"
  | "venus"
  | "saturn"
  | "rahu"
  | "ketu";

export type DignityLevel =
  | "exalted"
  | "own"
  | "moolatrikona"
  | "friendly"
  | "neutral"
  | "enemy"
  | "debilitated"
  | "unknown";

export type GenderOption = "male" | "female" | "other";

export interface PlanetPosition {
  graha: GrahaKey;
  displayName: string;
  rashi: RashiKey;
  navamshaRashi: RashiKey;
  house: number;
  degreeInSign: number;
  siderealLongitude: number;
  nakshatra: string;
  pada: 1 | 2 | 3 | 4;
  isRetrograde: boolean;
  isCombust: boolean;
  dignity: DignityLevel;
}

export interface AntardashaPeriod {
  lord: GrahaKey;
  startIso: string;
  endIso: string;
  durationMonths: number;
  isActive: boolean;
}

export interface DashaPeriod {
  lord: GrahaKey;
  startIso: string;
  endIso: string;
  durationYears: number;
  isActive: boolean;
  progressPercent: number;
  antardashas?: AntardashaPeriod[];
}

export interface MuhurtaWindow {
  id: string;
  label: string;
  labelTa: string;
  kind: "shubha" | "ashubha" | "neutral";
  startLocal: string;
  endLocal: string;
  descriptionEn: string;
  descriptionTa: string;
}

export interface DoubleTransitWindow {
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
  startIso: string;
  endIso: string;
  jupiterRashi: RashiKey;
  saturnRashi: RashiKey;
  targets7thHouse: boolean;
  targets7thLord: boolean;
}

export interface ChartPayload {
  meta: {
    name?: string;
    gender?: GenderOption;
    birthDate?: string;
    birthTime?: string;
    birthPlace?: string;
    birthCountry?: string;
    provider: string;
    engineVersion: string;
    ayanamsa: "lahiri" | "raman" | "kp";
    ayanamsaDegrees: number;
    nodeType: "true" | "mean";
    timezone: string;
    timePrecision: "exact" | "approximate" | "unknown";
    computedAtUtc: string;
  };
  core: {
    lagna: {
      rashi: RashiKey;
      navamshaRashi: RashiKey;
      degreeInSign: number;
      siderealLongitude: number;
      nakshatra: string;
      pada: 1 | 2 | 3 | 4;
      lord: GrahaKey;
    };
    rashi: {
      name: RashiKey;
      degreeInSign: number;
      lord: GrahaKey;
    };
    suryaRashi: {
      name: RashiKey;
      nakshatra: string;
      pada: 1 | 2 | 3 | 4;
    };
    nakshatra: {
      name: string;
      pada: 1 | 2 | 3 | 4;
      lord: GrahaKey;
    };
    janmaDasha: GrahaKey;
    dashaBalanceAtBirth?: {
      lord: GrahaKey;
      years: number;
      months: number;
      days: number;
    };
    birthPanchang?: {
      tamilMonthEn: string;
      tamilMonthTa: string;
      varaEn: string;
      varaTa: string;
      tithiEn: string;
      tithiTa: string;
      yogaEn: string;
      yogaTa: string;
      karanaEn: string;
      karanaTa: string;
    };
  };
  planets: PlanetPosition[];
  dashas: DashaPeriod[];
  transits: {
    dateLocal: string;
    sadeSatiStatus: "none" | "rising" | "peak" | "setting" | "unknown";
    positions: PlanetPosition[];
  };
  marriageDoubleTransits?: DoubleTransitWindow[];
  panchang: {
    dateLocal: string;
    varaEn: string;
    varaTa: string;
    sunriseLocal: string;
    sunsetLocal: string;
    tithi: string;
    tithiTa: string;
    yoga: string;
    yogaTa: string;
    karana: string;
    karanaTa: string;
    auspiciousnessScore: number;
    windows: MuhurtaWindow[];
  };
  flags: {
    manglik?: boolean;
    kaalSarpa?: boolean;
    notes: string[];
    notesTa: string[];
  };
}
