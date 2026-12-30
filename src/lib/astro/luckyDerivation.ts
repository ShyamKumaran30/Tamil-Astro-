import {
  formatGraha,
  formatNakshatra,
  formatRashi,
  RASHI_ORDER,
  type RashiKey,
} from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type { ChartPayload, GrahaKey } from "@/lib/astro/types";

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

// Classical Vedic / Chaldean Graha Sankhya (Planetary Numerology)
const GRAHA_NUMBERS: Record<GrahaKey, number> = {
  sun: 1,
  moon: 2,
  jupiter: 3,
  rahu: 4,
  mercury: 5,
  venus: 6,
  ketu: 7,
  saturn: 8,
  mars: 9,
};

const GRAHA_COLORS: Record<
  GrahaKey,
  { en: string; ta: string; hex: string }
> = {
  sun: { en: "Solar Gold & Copper", ta: "பொன்னிறம் & செம்பு", hex: "#F59E0B" },
  moon: { en: "Pearl White & Silver", ta: "முத்து வெள்ளை & வெள்ளி", hex: "#F8FAFC" },
  mars: { en: "Coral Red & Saffron", ta: "பவளச் சிவப்பு & காவி", hex: "#EF4444" },
  mercury: { en: "Emerald Green", ta: "மரகதப் பச்சை", hex: "#10B981" },
  jupiter: { en: "Turmeric Yellow & Gold", ta: "மஞ்சள் & தங்கம்", hex: "#FACC15" },
  venus: { en: "Ivory White & Sky Blue", ta: "தூய வெள்ளை & வான்நீலம்", hex: "#93C5FD" },
  saturn: { en: "Indigo & Deep Blue", ta: "கருநீலம் & அடர் நீலம்", hex: "#3730A3" },
  rahu: { en: "Electric Blue & Slate", ta: "நீலச் சாம்பல்", hex: "#6366F1" },
  ketu: { en: "Saffron & Earth Ochre", ta: "காவி & மண் நிறம்", hex: "#D97706" },
};

const GRAHA_GEMS: Record<GrahaKey, { en: string; ta: string }> = {
  sun: { en: "Ruby (Manickam)", ta: "மாணிக்கம்" },
  moon: { en: "Natural Pearl (Muthu)", ta: "முத்து" },
  mars: { en: "Red Coral (Pavalam)", ta: "பவளம்" },
  mercury: { en: "Emerald (Maragatham)", ta: "மரகதம்" },
  jupiter: { en: "Yellow Sapphire (Kanaka Pushparagam)", ta: "கனக புஷ்பராகம்" },
  venus: { en: "Diamond / White Sapphire", ta: "வைரம் / வெள்ளை புஷ்பராகம்" },
  saturn: { en: "Blue Sapphire (Neelam)", ta: "நீலக்கல்" },
  rahu: { en: "Hessonite (Gomedhagam)", ta: "கோமேதகம்" },
  ketu: { en: "Cat's Eye (Vaiduryam)", ta: "வைடூரியம்" },
};

const GRAHA_DEITIES: Record<GrahaKey, { en: string; ta: string }> = {
  sun: { en: "Lord Surya Narayana / Shiva", ta: "சூரிய நாராயணர் / சிவன்" },
  moon: { en: "Goddess Parvati / Lalitha", ta: "பார்வதி தேவி / லலிதாம்பிகை" },
  mars: { en: "Lord Murugan (Subramanya)", ta: "முருகப்பெருமான்" },
  mercury: { en: "Lord Maha Vishnu", ta: "மகாவிஷ்ணு" },
  jupiter: { en: "Lord Dakshinamurthy", ta: "ஸ்ரீ தட்சிணாமூர்த்தி" },
  venus: { en: "Goddess Mahalakshmi", ta: "மகாலட்சுமி தாயார்" },
  saturn: { en: "Lord Shani / Lord Hanuman", ta: "சனி பகவான் / ஆஞ்சநேயர்" },
  rahu: { en: "Goddess Durga", ta: "துர்க்கை அம்மன்" },
  ketu: { en: "Lord Ganesha (Vinayagar)", ta: "ஸ்ரீ விநாயகப் பெருமான்" },
};

const GRAHA_DAYS: Record<GrahaKey, { en: string; ta: string }> = {
  sun: { en: "Sunday", ta: "ஞாயிறு" },
  moon: { en: "Monday", ta: "திங்கள்" },
  mars: { en: "Tuesday", ta: "செவ்வாய்" },
  mercury: { en: "Wednesday", ta: "புதன்" },
  jupiter: { en: "Thursday", ta: "வியாழன்" },
  venus: { en: "Friday", ta: "வெள்ளி" },
  saturn: { en: "Saturday", ta: "சனி" },
  rahu: { en: "Saturday & Wednesday", ta: "சனி & புதன்" },
  ketu: { en: "Tuesday & Thursday", ta: "செவ்வாய் & வியாழன்" },
};

export interface DerivedLuckyFactor {
  key: "numbers" | "colors" | "gemstone" | "deity" | "days";
  titleEn: string;
  titleTa: string;
  valueEn: string;
  valueTa: string;
  howItCameEn: string;
  howItCameTa: string;
  swatches?: string[];
}

export function deriveLuckyFactors(
  chart: ChartPayload,
  locale: AstroLocale
): {
  factors: DerivedLuckyFactor[];
  primaryNumber: number;
  allNumbers: number[];
  fifthLord: GrahaKey;
  ninthLord: GrahaKey;
} {
  const lagnaIdx = RASHI_ORDER.indexOf(chart.core.lagna.rashi);
  const fifthRashi = RASHI_ORDER[(lagnaIdx + 4) % 12];
  const ninthRashi = RASHI_ORDER[(lagnaIdx + 8) % 12];

  const lagnaLord = chart.core.lagna.lord;
  const rashiLord = chart.core.rashi.lord;
  const nakshatraLord = chart.core.nakshatra.lord;
  const fifthLord = RASHI_LORDS[fifthRashi];
  const ninthLord = RASHI_LORDS[ninthRashi];

  const numPrimary = GRAHA_NUMBERS[rashiLord];
  const numLagna = GRAHA_NUMBERS[lagnaLord];
  const numBhagya = GRAHA_NUMBERS[ninthLord];
  const numNakshatra = GRAHA_NUMBERS[nakshatraLord];

  const allNumbers = Array.from(
    new Set([numPrimary, numLagna, numBhagya, numNakshatra])
  );

  // Choose primary gemstone from Lagna Lord (or 9th Bhagya Lord if Lagna Lord is Rahu/Ketu, which never happens for 12 rashis)
  const lagnaPlanetObj = chart.planets.find((p) => p.graha === lagnaLord);
  const ninthPlanetObj = chart.planets.find((p) => p.graha === ninthLord);
  const useNinthForGem = lagnaPlanetObj?.dignity === "debilitated" && ninthPlanetObj?.dignity !== "debilitated";
  const gemLord = useNinthForGem ? ninthLord : lagnaLord;

  const colorList = Array.from(new Set([lagnaLord, rashiLord, ninthLord]));
  const swatches = colorList.map((g) => GRAHA_COLORS[g].hex);
  const colorsEn = colorList.map((g) => GRAHA_COLORS[g].en).join(" · ");
  const colorsTa = colorList.map((g) => GRAHA_COLORS[g].ta).join(" · ");

  const daysList = Array.from(new Set([lagnaLord, ninthLord, fifthLord]));
  const daysEn = daysList.map((g) => GRAHA_DAYS[g].en).join(" · ");
  const daysTa = daysList.map((g) => GRAHA_DAYS[g].ta).join(" · ");

  const factors: DerivedLuckyFactor[] = [
    {
      key: "numbers",
      titleEn: "Lucky Numbers",
      titleTa: "அதிர்ஷ்ட எண்கள்",
      valueEn: `${numPrimary} (Primary) · ${allNumbers.slice(1).join(", ") || numPrimary}`,
      valueTa: `${numPrimary} (முதன்மை) · ${allNumbers.slice(1).join(", ") || numPrimary}`,
      howItCameEn: `Derived from Graha Sankhya: Rashi Lord ${formatGraha(rashiLord, "en")} = ${numPrimary}, Lagna Lord ${formatGraha(lagnaLord, "en")} = ${numLagna}, 9th (Bhagya) Lord ${formatGraha(ninthLord, "en")} = ${numBhagya}, & Nakshatra Lord ${formatGraha(nakshatraLord, "en")} = ${numNakshatra}.`,
      howItCameTa: `கிரக எண் கணிதம்: ராசி அதிபதி ${formatGraha(rashiLord, "ta")} = ${numPrimary}, லக்னாதிபதி ${formatGraha(lagnaLord, "ta")} = ${numLagna}, பாக்கியாதிபதி (9-ம்) ${formatGraha(ninthLord, "ta")} = ${numBhagya}, நட்சத்திர அதிபதி ${formatGraha(nakshatraLord, "ta")} = ${numNakshatra}.`,
    },
    {
      key: "colors",
      titleEn: "Lucky Colors",
      titleTa: "அதிர்ஷ்ட நிறங்கள்",
      valueEn: colorsEn,
      valueTa: colorsTa,
      swatches,
      howItCameEn: `Derived by combining the planetary color rays of Lagna Lord (${formatGraha(lagnaLord, "en")}), Moon Rashi Lord (${formatGraha(rashiLord, "en")}), and 9th Bhagya Lord (${formatGraha(ninthLord, "en")}).`,
      howItCameTa: `லக்னாதிபதி (${formatGraha(lagnaLord, "ta")}), ராசி அதிபதி (${formatGraha(rashiLord, "ta")}), மற்றும் 9-ம் பாக்கியாதிபதி (${formatGraha(ninthLord, "ta")}) ஆகியோரின் நிறங்களின் அடிப்படையில் கணிக்கப்பட்டது.`,
    },
    {
      key: "gemstone",
      titleEn: "Lucky Gemstone (Life Stone)",
      titleTa: "ராசி / லக்ன கல்",
      valueEn: `${GRAHA_GEMS[gemLord].en} (Consult before wearing)`,
      valueTa: `${GRAHA_GEMS[gemLord].ta} (ஆலோசனைக்குப் பின்)`,
      howItCameEn: useNinthForGem
        ? `Derived from 9th Bhagya Lord ${formatGraha(ninthLord, "en")} (${formatRashi(ninthRashi, "en")}), because Lagna Lord ${formatGraha(lagnaLord, "en")} is debilitated in ${formatRashi(lagnaPlanetObj!.rashi, "en")}.`
        : `Derived directly from your Lagna Lord ${formatGraha(lagnaLord, "en")} ruling ${formatRashi(chart.core.lagna.rashi, "en")} (1st House / Jeeva Ratna).`,
      howItCameTa: useNinthForGem
        ? `லக்னாதிபதி ${formatGraha(lagnaLord, "ta")} நீச்சம் பெற்றுள்ளதால், 9-ம் பாக்கியாதிபதி ${formatGraha(ninthLord, "ta")} (${formatRashi(ninthRashi, "ta")}) அடிப்படையில் இரத்தினம் தேர்ந்தெடுக்கப்பட்டது.`
        : `உங்கள் ${formatRashi(chart.core.lagna.rashi, "ta")} லக்ன அதிபதியான ${formatGraha(lagnaLord, "ta")} அடிப்படையில் (ஜீவ ரத்தினம்) கணிக்கப்பட்டது.`,
    },
    {
      key: "deity",
      titleEn: "Ruling / Ishta Deity",
      titleTa: "அதிதேவதை / இஷ்ட தெய்வம்",
      valueEn: `${GRAHA_DEITIES[rashiLord].en} & ${GRAHA_DEITIES[ninthLord].en}`,
      valueTa: `${GRAHA_DEITIES[rashiLord].ta} & ${GRAHA_DEITIES[ninthLord].ta}`,
      howItCameEn: `Anchored to your Janma Rashi Lord ${formatGraha(rashiLord, "en")} (${formatNakshatra(chart.core.nakshatra.name, "en")}) and 9th Dharma Lord ${formatGraha(ninthLord, "en")}.`,
      howItCameTa: `உங்கள் ஜென்ம ராசி அதிபதி ${formatGraha(rashiLord, "ta")} (${formatNakshatra(chart.core.nakshatra.name, "ta")}) மற்றும் 9-ம் தர்ம அதிபதி ${formatGraha(ninthLord, "ta")} அடிப்படையில் வழிபாட்டுத் தெய்வம் கணிக்கப்பட்டது.`,
    },
    {
      key: "days",
      titleEn: "Lucky Days (Vara)",
      titleTa: "அதிர்ஷ்ட நாட்கள்",
      valueEn: daysEn,
      valueTa: daysTa,
      howItCameEn: `Mapped to the weekdays ruled by your Trikona Lords: 1st Lagna Lord (${formatGraha(lagnaLord, "en")}), 9th Bhagya Lord (${formatGraha(ninthLord, "en")}), and 5th Poorva Punya Lord (${formatGraha(fifthLord, "en")}).`,
      howItCameTa: `திரிகோண அதிபதிகளான லக்னம் (1-ம்: ${formatGraha(lagnaLord, "ta")}), பாக்கியம் (9-ம்: ${formatGraha(ninthLord, "ta")}), மற்றும் பூர்வ புண்ணியம் (5-ம்: ${formatGraha(fifthLord, "ta")}) ஆகியோரின் கிழமைகள்.`,
    },
  ];

  void locale;
  return {
    factors,
    primaryNumber: numPrimary,
    allNumbers,
    fifthLord,
    ninthLord,
  };
}
