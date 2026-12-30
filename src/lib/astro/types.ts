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

export interface PanchangAngaTransition {
  index: number;
  name: string;
  nameTa: string;
  endIso: string;
  endLocal: string;
  nextIndex: number;
  nextName: string;
  nextNameTa: string;
}

export interface PanchangAngaDetail {
  atSunrise: {
    index: number;
    name: string;
    nameTa: string;
  };
  endIso: string | null;
  endLocal: string | null;
  next: {
    index: number;
    name: string;
    nameTa: string;
  } | null;
  transitions: PanchangAngaTransition[];
  /** True when the same anga runs through the next sunrise (Adhika / repeated). */
  isRepeated: boolean;
  /** True when 2+ transitions happen before the next sunrise (Kshaya / skipped). */
  hasSkipped: boolean;
}

export interface TamilDateInfo {
  monthEn: string;
  monthTa: string;
  rashi: RashiKey;
  day: number;
  sankrantiIso: string;
  sankrantiLocal: string;
  dayOneDateLocal: string;
}

export interface PanchangSettings {
  ayanamsa: "lahiri" | "raman" | "kp";
  ayanamsaLabel: string;
  tradition: "Thirukanitha";
  sunriseDefinition: string;
  tamilMonthRule: string;
  place?: string;
  timezone: string;
  latitude: number;
  longitude: number;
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
    nextSunriseLocal?: string;
    tithi: string;
    tithiTa: string;
    nakshatra?: string;
    nakshatraTa?: string;
    yoga: string;
    yogaTa: string;
    karana: string;
    karanaTa: string;
    auspiciousnessScore: number;
    tamilDate?: TamilDateInfo;
    angam?: {
      tithi: PanchangAngaDetail;
      nakshatra: PanchangAngaDetail;
      yoga: PanchangAngaDetail;
      karana: PanchangAngaDetail;
    };
    rahuKalam?: { startLocal: string; endLocal: string };
    yamagandam?: { startLocal: string; endLocal: string };
    gulikai?: { startLocal: string; endLocal: string };
    settings?: PanchangSettings;
    windows: MuhurtaWindow[];
  };
  flags: {
    manglik?: boolean;
    kaalSarpa?: boolean;
    notes: string[];
    notesTa: string[];
  };
}
