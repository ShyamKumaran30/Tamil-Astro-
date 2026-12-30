import type { AstroLocale } from "@/lib/astro/locale";
import type { DignityLevel, GrahaKey, MuhurtaWindow } from "@/lib/astro/types";

export const RASHI_LABELS = {
  Mesha: { en: "Mesha (Aries)", ta: "மேஷம்" },
  Vrishabha: { en: "Vrishabha (Taurus)", ta: "ரிஷபம்" },
  Mithuna: { en: "Mithuna (Gemini)", ta: "மிதுனம்" },
  Karka: { en: "Karka (Cancer)", ta: "கடகம்" },
  Simha: { en: "Simha (Leo)", ta: "சிம்மம்" },
  Kanya: { en: "Kanya (Virgo)", ta: "கன்னி" },
  Tula: { en: "Tula (Libra)", ta: "துலாம்" },
  Vrishchika: { en: "Vrishchika (Scorpio)", ta: "விருச்சிகம்" },
  Dhanus: { en: "Dhanus (Sagittarius)", ta: "தனுசு" },
  Makara: { en: "Makara (Capricorn)", ta: "மகரம்" },
  Kumbha: { en: "Kumbha (Aquarius)", ta: "கும்பம்" },
  Meena: { en: "Meena (Pisces)", ta: "மீனம்" },
} as const;

export type RashiKey = keyof typeof RASHI_LABELS;

export const RASHI_ORDER: readonly RashiKey[] = [
  "Mesha",
  "Vrishabha",
  "Mithuna",
  "Karka",
  "Simha",
  "Kanya",
  "Tula",
  "Vrishchika",
  "Dhanus",
  "Makara",
  "Kumbha",
  "Meena",
];

export const RASHI_SYMBOLS: Record<RashiKey, string> = {
  Mesha: "♈",
  Vrishabha: "♉",
  Mithuna: "♊",
  Karka: "♋",
  Simha: "♌",
  Kanya: "♍",
  Tula: "♎",
  Vrishchika: "♏",
  Dhanus: "♐",
  Makara: "♑",
  Kumbha: "♒",
  Meena: "♓",
};

export interface RashiProfileMeta {
  symbolEn: string;
  symbolTa: string;
  elementEn: string;
  elementTa: string;
  natureEn: string;
  natureTa: string;
  traitsEn: string;
  traitsTa: string;
  luckyNumbers: number[];
  luckyColorsEn: string;
  luckyColorsTa: string;
  luckyColorSwatches: string[];
  gemstoneEn: string;
  gemstoneTa: string;
  deityEn: string;
  deityTa: string;
  luckyDaysEn: string;
  luckyDaysTa: string;
}

export const RASHI_META: Record<RashiKey, RashiProfileMeta> = {
  Mesha: {
    symbolEn: "The Ram",
    symbolTa: "ஆடு (மேஷம்)",
    elementEn: "Fire (Agni)",
    elementTa: "நெருப்பு (அக்னி)",
    natureEn: "Movable (Chara)",
    natureTa: "சர ராசி",
    traitsEn: "Courageous, Pioneering, Direct, Energetic",
    traitsTa: "துணிச்சலானவர், முன்னோடி, நேரடியானவர், சுறுசுறுப்பானவர்",
    luckyNumbers: [9, 1, 5],
    luckyColorsEn: "Coral Red, Saffron, White",
    luckyColorsTa: "செந்நிறம், காவி, வெள்ளை",
    luckyColorSwatches: ["#DC2626", "#F59E0B", "#F8FAFC"],
    gemstoneEn: "Red Coral (Moonga / Pavalam)",
    gemstoneTa: "பவளம்",
    deityEn: "Lord Murugan / Narasimha",
    deityTa: "முருகப்பெருமான்",
    luckyDaysEn: "Tuesday & Sunday",
    luckyDaysTa: "செவ்வாய் & ஞாயிறு",
  },
  Vrishabha: {
    symbolEn: "The Bull",
    symbolTa: "காளை (ரிஷபம்)",
    elementEn: "Earth (Prithvi)",
    elementTa: "நிலம் (பிருத்வி)",
    natureEn: "Fixed (Sthira)",
    natureTa: "ஸ்திர ராசி",
    traitsEn: "Patient, Artistic, Resolute, Grounded",
    traitsTa: "பொறுமையானவர், கலைநயம், உறுதியானவர்",
    luckyNumbers: [6, 5, 8],
    luckyColorsEn: "White, Cream, Pastel Blue",
    luckyColorsTa: "வெள்ளை, இளமஞ்சள், வான்நீலம்",
    luckyColorSwatches: ["#FFFFFF", "#FEF3C7", "#93C5FD"],
    gemstoneEn: "Diamond / White Sapphire",
    gemstoneTa: "வைரம் / வெள்ளை புஷ்பராகம்",
    deityEn: "Goddess Mahalakshmi",
    deityTa: "மகாலட்சுமி தாயார்",
    luckyDaysEn: "Friday & Wednesday",
    luckyDaysTa: "வெள்ளி & புதன்",
  },
  Mithuna: {
    symbolEn: "The Twins",
    symbolTa: "இரட்டையர் (மிதுனம்)",
    elementEn: "Air (Vayu)",
    elementTa: "காற்று (வாயு)",
    natureEn: "Dual (Dwiswabhava)",
    natureTa: "உபய ராசி",
    traitsEn: "Eloquent, Analytical, Versatile, Curious",
    traitsTa: "பேச்சுத் திறன், அறிவாற்றல், பன்முகத் திறமை",
    luckyNumbers: [5, 3, 6],
    luckyColorsEn: "Emerald Green, Soft Yellow",
    luckyColorsTa: "பச்சை, இளம் மஞ்சள்",
    luckyColorSwatches: ["#10B981", "#FDE68A", "#E2E8F0"],
    gemstoneEn: "Emerald (Panna / Maragatham)",
    gemstoneTa: "மரகதம்",
    deityEn: "Lord Maha Vishnu",
    deityTa: "மகாவிஷ்ணு",
    luckyDaysEn: "Wednesday & Friday",
    luckyDaysTa: "புதன் & வெள்ளி",
  },
  Karka: {
    symbolEn: "The Crab",
    symbolTa: "நண்டு (கடகம்)",
    elementEn: "Water (Jala)",
    elementTa: "நீர் (ஜலம்)",
    natureEn: "Movable (Chara)",
    natureTa: "சர ராசி",
    traitsEn: "Intuitive, Nurturing, Protective, Reflective",
    traitsTa: "உள்ளுணர்வு, அன்பானவர், காக்கும் குணம்",
    luckyNumbers: [2, 7, 9],
    luckyColorsEn: "Pearl White, Silver, Sea Blue",
    luckyColorsTa: "முத்து வெள்ளை, வெள்ளி, கடல் நீலம்",
    luckyColorSwatches: ["#F8FAFC", "#CBD5E1", "#38BDF8"],
    gemstoneEn: "Natural Pearl (Moti / Muthu)",
    gemstoneTa: "முத்து",
    deityEn: "Goddess Parvati / Shiva",
    deityTa: "பார்வதி தேவி / சிவன்",
    luckyDaysEn: "Monday & Thursday",
    luckyDaysTa: "திங்கள் & வியாழன்",
  },
  Simha: {
    symbolEn: "The Lion",
    symbolTa: "சிங்கம் (சிம்மம்)",
    elementEn: "Fire (Agni)",
    elementTa: "நெருப்பு (அக்னி)",
    natureEn: "Fixed (Sthira)",
    natureTa: "ஸ்திர ராசி",
    traitsEn: "Regal, Generous, Leadership, Radiant",
    traitsTa: "தலைமைப் பண்பு, பெருந்தன்மை, ஒளிமயமானவர்",
    luckyNumbers: [1, 4, 9],
    luckyColorsEn: "Solar Gold, Crimson, Copper",
    luckyColorsTa: "தங்க நிறம், செம்மஞ்சள், செம்பு",
    luckyColorSwatches: ["#F59E0B", "#EA580C", "#FDE047"],
    gemstoneEn: "Ruby (Manikya / Manickam)",
    gemstoneTa: "மாணிக்கம்",
    deityEn: "Lord Surya / Lord Rama",
    deityTa: "சூரிய பகவான் / ஸ்ரீ ராமர்",
    luckyDaysEn: "Sunday & Tuesday",
    luckyDaysTa: "ஞாயிறு & செவ்வாய்",
  },
  Kanya: {
    symbolEn: "The Maiden",
    symbolTa: "கன்னிப் பெண்",
    elementEn: "Earth (Prithvi)",
    elementTa: "நிலம் (பிருத்வி)",
    natureEn: "Dual (Dwiswabhava)",
    natureTa: "உபய ராசி",
    traitsEn: "Methodical, Discriminating, Service-minded, Precise",
    traitsTa: "நேர்த்தியானவர், பகுப்பாய்வுத் திறன், சேவை மனப்பான்மை",
    luckyNumbers: [5, 6, 3],
    luckyColorsEn: "Forest Green, Ivory, Earth Brown",
    luckyColorsTa: "கடும் பச்சை, தந்த நிறம்",
    luckyColorSwatches: ["#059669", "#FEFCE8", "#92400E"],
    gemstoneEn: "Emerald (Maragatham)",
    gemstoneTa: "மரகதம்",
    deityEn: "Lord Vishnu / Narayana",
    deityTa: "ஸ்ரீமந் நாராயணன்",
    luckyDaysEn: "Wednesday & Friday",
    luckyDaysTa: "புதன் & வெள்ளி",
  },
  Tula: {
    symbolEn: "The Scales",
    symbolTa: "தராசு (துலாம்)",
    elementEn: "Air (Vayu)",
    elementTa: "காற்று (வாயு)",
    natureEn: "Movable (Chara)",
    natureTa: "சர ராசி",
    traitsEn: "Balanced, Diplomatic, Aesthetic, Fair",
    traitsTa: "சமநிலை, இராஜதந்திரம், அழகுணர்ச்சி",
    luckyNumbers: [6, 5, 8],
    luckyColorsEn: "Ivory, Sky Blue, Rose Gold",
    luckyColorsTa: "வெள்ளை, வான்நீலம், இளஞ்சிவப்பு",
    luckyColorSwatches: ["#F8FAFC", "#7DD3FC", "#FDA4AF"],
    gemstoneEn: "Diamond / Opal",
    gemstoneTa: "வைரம் / ஓபல்",
    deityEn: "Goddess Lakshmi",
    deityTa: "லட்சுமி தேவி",
    luckyDaysEn: "Friday & Saturday",
    luckyDaysTa: "வெள்ளி & சனி",
  },
  Vrishchika: {
    symbolEn: "The Scorpion",
    symbolTa: "தேள் (விருச்சிகம்)",
    elementEn: "Water (Jala)",
    elementTa: "நீர் (ஜலம்)",
    natureEn: "Fixed (Sthira)",
    natureTa: "ஸ்திர ராசி",
    traitsEn: "Deep, Transformative, Perceptive, Fearless",
    traitsTa: "ஆழ்ந்த சிந்தனை, மாற்றம் காண்பவர், அஞ்சாதவர்",
    luckyNumbers: [9, 2, 3],
    luckyColorsEn: "Deep Maroon, Rust, Gold",
    luckyColorsTa: "அரக்கு, செம்பழுப்பு, பொன்னிறம்",
    luckyColorSwatches: ["#991B1B", "#C2410C", "#FBBF24"],
    gemstoneEn: "Red Coral (Pavalam)",
    gemstoneTa: "பவளம்",
    deityEn: "Lord Subramanya / Kartikeya",
    deityTa: "சுப்பிரமணிய சுவாமி",
    luckyDaysEn: "Tuesday & Thursday",
    luckyDaysTa: "செவ்வாய் & வியாழன்",
  },
  Dhanus: {
    symbolEn: "The Archer",
    symbolTa: "வில் (தனுசு)",
    elementEn: "Fire (Agni)",
    elementTa: "நெருப்பு (அக்னி)",
    natureEn: "Dual (Dwiswabhava)",
    natureTa: "உபய ராசி",
    traitsEn: "Philosophical, Truth-seeker, Optimistic, Noble",
    traitsTa: "தத்துவ சிந்தனை, சத்தியத்தை நாடுபவர், உயர்ந்த நோக்கம்",
    luckyNumbers: [3, 9, 1],
    luckyColorsEn: "Temple Gold, Turmeric Yellow, Saffron",
    luckyColorsTa: "தங்க நிறம், மஞ்சள், காவி",
    luckyColorSwatches: ["#FACC15", "#F59E0B", "#FB923C"],
    gemstoneEn: "Yellow Sapphire (Pushparagam)",
    gemstoneTa: "கனக புஷ்பராகம்",
    deityEn: "Lord Dakshinamurthy",
    deityTa: "தட்சிணாமூர்த்தி",
    luckyDaysEn: "Thursday & Sunday",
    luckyDaysTa: "வியாழன் & ஞாயிறு",
  },
  Makara: {
    symbolEn: "The Sea-Goat",
    symbolTa: "மகரம் (முதலை)",
    elementEn: "Earth (Prithvi)",
    elementTa: "நிலம் (பிருத்வி)",
    natureEn: "Movable (Chara)",
    natureTa: "சர ராசி",
    traitsEn: "Disciplined, Enduring, Pragmatic, Strategic",
    traitsTa: "கட்டுப்பாடு, விடாமுயற்சி, நடைமுறை அறிவு",
    luckyNumbers: [8, 6, 4],
    luckyColorsEn: "Indigo, Slate Grey, Midnight Blue",
    luckyColorsTa: "கருநீலம், சாம்பல், அடர் நீலம்",
    luckyColorSwatches: ["#1E3A8A", "#475569", "#0F172A"],
    gemstoneEn: "Blue Sapphire (Neelam)",
    gemstoneTa: "நீலக்கல்",
    deityEn: "Lord Shani / Lord Hanuman",
    deityTa: "சனி பகவான் / ஆஞ்சநேயர்",
    luckyDaysEn: "Saturday & Friday",
    luckyDaysTa: "சனி & வெள்ளி",
  },
  Kumbha: {
    symbolEn: "Water-Bearer (Kumbha)",
    symbolTa: "குடம் (கும்பம்)",
    elementEn: "Air (Vayu)",
    elementTa: "காற்று (வாயு)",
    natureEn: "Fixed (Sthira)",
    natureTa: "ஸ்திர ராசி",
    traitsEn: "Emotional depth, Humanitarian, Visionary, Karmic",
    traitsTa: "ஆழ்ந்த உணர்வு, மனிதநேயம், தொலைநோக்குப் பார்வை",
    luckyNumbers: [8, 5, 6, 9],
    luckyColorsEn: "Deep Blue, Black, Indigo, Yellow",
    luckyColorsTa: "கருநீலம், கருப்பு, இண்டிகோ, மஞ்சள்",
    luckyColorSwatches: ["#1D4ED8", "#0F172A", "#4338CA", "#FACC15"],
    gemstoneEn: "Blue Sapphire (Neelam) · Consult before wearing",
    gemstoneTa: "நீலக்கல் (ஆலோசனைக்குப் பின்)",
    deityEn: "Lord Shiva / Lord Hanuman",
    deityTa: "சிவபெருமான் / ஆஞ்சநேயர்",
    luckyDaysEn: "Saturday & Thursday",
    luckyDaysTa: "சனி & வியாழன்",
  },
  Meena: {
    symbolEn: "Twin Fishes",
    symbolTa: "இரட்டை மீன் (மீனம்)",
    elementEn: "Water (Jala)",
    elementTa: "நீர் (ஜலம்)",
    natureEn: "Dual (Dwiswabhava)",
    natureTa: "உபய ராசி",
    traitsEn: "Compassionate, Mystical, Wise, Creative",
    traitsTa: "இரக்க குணம், ஆன்மீக நாட்டம், ஞானம்",
    luckyNumbers: [3, 7, 2],
    luckyColorsEn: "Saffron Yellow, Sea Green, Pearl",
    luckyColorsTa: "மஞ்சள், கடல் பச்சை, முத்து",
    luckyColorSwatches: ["#EAB308", "#2DD4BF", "#F8FAFC"],
    gemstoneEn: "Yellow Sapphire (Pushparagam)",
    gemstoneTa: "கனக புஷ்பராகம்",
    deityEn: "Lord Vishnu / Guru Brihaspati",
    deityTa: "மகாவிஷ்ணு / குரு பகவான்",
    luckyDaysEn: "Thursday & Monday",
    luckyDaysTa: "வியாழன் & திங்கள்",
  },
};

export const GRAHA_LABELS: Record<GrahaKey, { en: string; ta: string; sanskrit: string }> = {
  sun: { en: "Surya (Sun)", ta: "சூரியன்", sanskrit: "Surya" },
  moon: { en: "Chandhran (Moon)", ta: "சந்திரன்", sanskrit: "Chandra" },
  mars: { en: "Sevvai (Mars)", ta: "செவ்வாய்", sanskrit: "Mangala" },
  mercury: { en: "Bhuthan (Mercury)", ta: "புதன்", sanskrit: "Budha" },
  jupiter: { en: "Guru (Jupiter)", ta: "குரு", sanskrit: "Brihaspati" },
  venus: { en: "Sukran (Venus)", ta: "சுக்கிரன்", sanskrit: "Shukra" },
  saturn: { en: "Shani (Saturn)", ta: "சனி", sanskrit: "Shani" },
  rahu: { en: "Raghu (North Node)", ta: "ராகு", sanskrit: "Rahu" },
  ketu: { en: "Kethu (South Node)", ta: "கேது", sanskrit: "Ketu" },
};

export const GRAHA_GLYPHS: Record<GrahaKey, string> = {
  sun: "☉",
  moon: "☽",
  mars: "♂",
  mercury: "☿",
  jupiter: "♃",
  venus: "♀",
  saturn: "♄",
  rahu: "☊",
  ketu: "☋",
};

export const NAKSHATRA_LABELS: Record<string, { en: string; ta: string }> = {
  Ashwini: { en: "Ashwini", ta: "அஸ்வினி" },
  Bharani: { en: "Bharani", ta: "பரணி" },
  Krittika: { en: "Krittika", ta: "கார்த்திகை" },
  Rohini: { en: "Rohini", ta: "ரோகிணி" },
  Mrigashira: { en: "Mrigashira", ta: "மிருகசீரிடம்" },
  Ardra: { en: "Ardra", ta: "திருவாதிரை" },
  Punarvasu: { en: "Punarvasu", ta: "புனர்பூசம்" },
  Pushya: { en: "Pushya", ta: "பூசம்" },
  Ashlesha: { en: "Ashlesha", ta: "ஆயில்யம்" },
  Magha: { en: "Magha", ta: "மகம்" },
  PurvaPhalguni: { en: "Purva Phalguni", ta: "பூரம்" },
  UttaraPhalguni: { en: "Uttara Phalguni", ta: "உத்திரம்" },
  Hasta: { en: "Hasta", ta: "ஹஸ்தம்" },
  Chitra: { en: "Chitra", ta: "சித்திரை" },
  Swati: { en: "Swati", ta: "சுவாதி" },
  Vishakha: { en: "Vishakha", ta: "விசாகம்" },
  Anuradha: { en: "Anuradha", ta: "அனுஷம்" },
  Jyeshtha: { en: "Jyeshtha", ta: "கேட்டை" },
  Mula: { en: "Mula", ta: "மூலம்" },
  PurvaAshadha: { en: "Purva Ashadha", ta: "பூராடம்" },
  UttaraAshadha: { en: "Uttara Ashadha", ta: "உத்திராடம்" },
  Shravana: { en: "Shravana", ta: "திருவோணம்" },
  Dhanishta: { en: "Dhanishta", ta: "அவிட்டம்" },
  Shatabhisha: { en: "Shatabhisha", ta: "சதயம்" },
  PurvaBhadrapada: { en: "Purva Bhadrapada", ta: "பூரட்டாதி" },
  UttaraBhadrapada: { en: "Uttara Bhadrapada", ta: "உத்திரட்டாதி" },
  Revati: { en: "Revati", ta: "ரேவதி" },
};

export const DIGNITY_LABELS: Record<DignityLevel, { en: string; ta: string }> = {
  exalted: { en: "Exalted (Uchcha)", ta: "உச்சம்" },
  moolatrikona: { en: "Moolatrikona", ta: "மூலத்திரிகோணம்" },
  own: { en: "Own Sign (Swakshetra)", ta: "ஆட்சி" },
  friendly: { en: "Friendly Sign (Mitra)", ta: "நட்பு" },
  neutral: { en: "Neutral Sign (Sama)", ta: "சமம்" },
  enemy: { en: "Enemy Sign (Shatru)", ta: "பகை" },
  debilitated: { en: "Debilitated (Neecha)", ta: "நீச்சம்" },
  unknown: { en: "Standard", ta: "இயல்பு" },
};

export const HOUSE_NAMES: Record<number, { en: string; ta: string }> = {
  1: { en: "1st House (Tanu)", ta: "1-ம் வீடு (லக்னம்)" },
  2: { en: "2nd House (Dhana)", ta: "2-ம் வீடு (தனம்)" },
  3: { en: "3rd House (Sahaja)", ta: "3-ம் வீடு (சகோதரம்)" },
  4: { en: "4th House (Sukha)", ta: "4-ம் வீடு (சுகம்)" },
  5: { en: "5th House (Putra)", ta: "5-ம் வீடு (புத்திரம்)" },
  6: { en: "6th House (Ari)", ta: "6-ம் வீடு (ரோகம்/சத்ரு)" },
  7: { en: "7th House (Yuvati)", ta: "7-ம் வீடு (களத்திரம்)" },
  8: { en: "8th House (Randhra)", ta: "8-ம் வீடு (ஆயுள்)" },
  9: { en: "9th House (Dharma)", ta: "9-ம் வீடு (பாக்கியம்)" },
  10: { en: "10th House (Karma)", ta: "10-ம் வீடு (தொழில்)" },
  11: { en: "11th House (Labha)", ta: "11-ம் வீடு (லாபம்)" },
  12: { en: "12th House (Vyaya)", ta: "12-ம் வீடு (விரயம்)" },
};

export const MUHURTA_KIND_LABELS: Record<
  MuhurtaWindow["kind"],
  { en: string; ta: string }
> = {
  shubha: { en: "Shubha (Auspicious)", ta: "சுப நேரம்" },
  ashubha: { en: "Ashubha (Caution)", ta: "அசுப நேரம்" },
  neutral: { en: "Neutral", ta: "சாதாரண நேரம்" },
};

export const SADE_SATI_LABELS = {
  none: { en: "No Active Sade Sati", ta: "ஏழரைச் சனி இல்லை" },
  rising: { en: "7.5 Shani — Rising (12th)", ta: "ஏழரைச் சனி — விரயச் சனி (தொடக்கம்)" },
  peak: { en: "7.5 Shani — Peak (1st)", ta: "ஏழரைச் சனி — ஜென்ம சனி (உச்சம்)" },
  setting: { en: "7.5 Shani — Setting (2nd)", ta: "ஏழரைச் சனி — பாத சனி (நிறைவு)" },
  unknown: { en: "Unverified", ta: "உறுதிப்படுத்தப்படவில்லை" },
} as const;

export function formatRashi(name: string, locale: AstroLocale): string {
  const key = name as RashiKey;
  return RASHI_LABELS[key]?.[locale] ?? name;
}

export function formatGraha(graha: GrahaKey, locale: AstroLocale): string {
  return GRAHA_LABELS[graha]?.[locale] ?? graha;
}

export function formatNakshatra(name: string, locale: AstroLocale): string {
  const compact = name.replace(/\s+/g, "");
  return (
    NAKSHATRA_LABELS[name]?.[locale] ??
    NAKSHATRA_LABELS[compact]?.[locale] ??
    name
  );
}
