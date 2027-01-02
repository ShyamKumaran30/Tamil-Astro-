import { formatRashi, RASHI_ORDER, type RashiKey } from "@/lib/astro/i18n";
import {
  NAKSHATRA_NAMES_EN,
  NAKSHATRA_NAMES_TA,
} from "@/lib/astro/panchangam";
import { getPoruthamProfile } from "@/lib/astro/poruthamData";
import type { PoruthamCanonicalKey } from "@/lib/astro/poruthamExplain";
import { buildPoruthamExplanation } from "@/lib/astro/poruthamExplain";
import type { GrahaKey } from "@/lib/astro/types";

export interface ExplainPoruthamInput {
  name: PoruthamCanonicalKey;
  match: boolean;
}

export interface ExplainPersonInput {
  rashi: RashiKey;
  nakshatra: string;
  pada: 1 | 2 | 3 | 4;
  uncertain?: boolean;
}

export interface DeepPlanetInsight {
  planet: string;
  role: string;
  impact: string;
  tone: "positive" | "attention" | "neutral";
}

export interface DeepPoruthamAnalysis {
  headline: string;
  overview: string;
  scoreBand: "strong" | "balanced" | "needs_review";
  strengths: Array<{ name: string; summary: string }>;
  watchouts: Array<{ name: string; summary: string; critical: boolean }>;
  keyPlanets: DeepPlanetInsight[];
  nextSteps: string[];
  disclaimer: string;
}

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

const NAKSHATRA_LORD_CYCLE: GrahaKey[] = [
  "ketu",
  "venus",
  "sun",
  "moon",
  "mars",
  "rahu",
  "jupiter",
  "saturn",
  "mercury",
];

const GRAHA_NAMES: Record<GrahaKey, { en: string; ta: string }> = {
  sun: { en: "Suryan (Sun)", ta: "சூரியன்" },
  moon: { en: "Chandran (Moon)", ta: "சந்திரன்" },
  mars: { en: "Sevvai (Mars)", ta: "செவ்வாய்" },
  mercury: { en: "Bhuthan (Mercury)", ta: "புதன்" },
  jupiter: { en: "Guru (Jupiter)", ta: "குரு" },
  venus: { en: "Sukran (Venus)", ta: "சுக்கிரன்" },
  saturn: { en: "Shani (Saturn)", ta: "சனி" },
  rahu: { en: "Rahu (North Node)", ta: "ராகு" },
  ketu: { en: "Ketu (South Node)", ta: "கேது" },
};

const GRAHA_PLANET_MEANING: Record<GrahaKey, { en: string; ta: string }> = {
  sun: {
    en: "self-respect, clarity, vitality, and leadership",
    ta: "தன்னம்பிக்கை, தெளிவு, ஆரோக்கியம் மற்றும் தலைமைப் பண்பு",
  },
  moon: {
    en: "emotional comfort, mental peace, and family feelings",
    ta: "மன அமைதி, உணர்ச்சிப் பிணைப்பு மற்றும் குடும்ப பாசம்",
  },
  mars: {
    en: "energy, courage, assertiveness, and handling conflict",
    ta: "செயல் வேகம், துணிச்சல் மற்றும் கருத்து வேறுபாட்டைக் கையாளும் விதம்",
  },
  mercury: {
    en: "communication, humor, flexibility, and everyday reasoning",
    ta: "பேச்சுத் திறன், புரிதல் மற்றும் அன்றாட சிந்தனைத் தெளிவு",
  },
  jupiter: {
    en: "wisdom, patience, values, blessings, and long-term growth",
    ta: "ஞானம், பொறுமை, நல்வாழ்வு மற்றும் நீண்டகால ஆசீர்வாதம்",
  },
  venus: {
    en: "affection, harmony, comfort, trust, and marital warmth",
    ta: "அன்பு, நெருக்கம், இணக்கம் மற்றும் தாம்பத்திய மகிழ்ச்சி",
  },
  saturn: {
    en: "responsibility, patience, commitment, and steady endurance",
    ta: "பொறுப்பு, நிதானம், உறுதி மற்றும் நீண்டகாலத் தாங்கும் திறன்",
  },
  rahu: {
    en: "ambition, curiosity, modern thinking, and sudden shifts",
    ta: "உயர் இலக்கு, புதுமை சிந்தனை, ஆராய்ச்சி மற்றும் திடீர் மாற்றங்கள்",
  },
  ketu: {
    en: "intuition, spirituality, introspection, and inner detachment",
    ta: "உள்ளுணர்வு, ஆன்மீகம், நிதானம் மற்றும் ஆழ்ந்த சிந்தனை",
  },
};

function getNakIndex(name: string): number {
  const clean = name.replace(/\s+/g, "").toLowerCase();
  const idx = NAKSHATRA_NAMES_EN.findIndex(
    (n) => n.replace(/\s+/g, "").toLowerCase() === clean
  );
  return idx >= 0 ? idx : 0;
}

const PORUTHAM_NAMES_TA: Record<PoruthamCanonicalKey, string> = {
  Dinam: "தினம்",
  Ganam: "கணம்",
  Mahendram: "மகேந்திரம்",
  "Sthree Deergham": "ஸ்திரீ தீர்க்கம்",
  Yoni: "யோனி",
  Rasi: "ராசி",
  Rasiyathipathi: "ராசி அதிபதி",
  Vasyam: "வசியம்",
  Rajju: "ரஜ்ஜு",
  Vedhai: "வேதை",
};

/**
 * Builds a comprehensive, grounded, non-fear-based bilingual analysis of
 * a 10-Porutham match using ONLY calculated values (zero PII).
 */
export function buildDeepPoruthamAnalysis(params: {
  locale: "en" | "ta";
  score: number;
  maximumScore: number;
  results: ExplainPoruthamInput[];
  bride?: ExplainPersonInput;
  groom?: ExplainPersonInput;
}): DeepPoruthamAnalysis {
  const { locale, score, maximumScore, results, bride, groom } = params;
  const isTa = locale === "ta";

  const matched = results.filter((r) => r.match);
  const unmatched = results.filter((r) => !r.match);
  const matchedCount = matched.length;
  const totalCount = results.length || 10;

  const findMatch = (k: PoruthamCanonicalKey) =>
    results.find((r) => r.name === k)?.match;

  const rajjuMatch = findMatch("Rajju");
  const vedhaiMatch = findMatch("Vedhai");
  const rasiMatch = findMatch("Rasi");
  const lordMatch = findMatch("Rasiyathipathi");

  const scoreBand: DeepPoruthamAnalysis["scoreBand"] =
    rajjuMatch === false || vedhaiMatch === false || matchedCount <= 4
      ? "needs_review"
      : matchedCount >= 7 && score >= 6.5
        ? "strong"
        : "balanced";

  const headline = isTa
    ? scoreBand === "strong"
      ? `நல்ல இணக்கம் (${score}/${maximumScore} · ${matchedCount}/10 பொருந்தும்)`
      : scoreBand === "balanced"
        ? `சமச்சீர் பொருத்தம் (${score}/${maximumScore} · ${matchedCount}/10 பொருந்தும்)`
        : `விரிவான ஜாதக ஆய்வு தேவை (${score}/${maximumScore} · ${matchedCount}/10 பொருந்தும்)`
    : scoreBand === "strong"
      ? `Strong Traditional Match (${score}/${maximumScore} · ${matchedCount}/10 Matched)`
      : scoreBand === "balanced"
        ? `Balanced Match — Review Key Areas (${score}/${maximumScore} · ${matchedCount}/10 Matched)`
        : `Closer Full-Chart Review Recommended (${score}/${maximumScore} · ${matchedCount}/10 Matched)`;

  const coreIssueNotesTa: string[] = [];
  const coreIssueNotesEn: string[] = [];
  if (rajjuMatch === false) {
    coreIssueNotesTa.push("ரஜ்ஜுப் பொருத்தம் இல்லை");
    coreIssueNotesEn.push("Rajju does not match");
  }
  if (vedhaiMatch === false) {
    coreIssueNotesTa.push("வேதைப் பொருத்தம் இல்லை");
    coreIssueNotesEn.push("Vedhai does not match");
  }
  if (rasiMatch === false) {
    coreIssueNotesTa.push("ராசி தூரப் பொருத்தம் இல்லை");
    coreIssueNotesEn.push("Rasi distance does not match");
  }

  const overview = isTa
    ? `${totalCount} பொருத்தங்களில் ${matchedCount} பொருந்தியுள்ளன (${score}/${maximumScore} புள்ளிகள்); ${unmatched.length} பொருத்தங்கள் பொருந்தவில்லை. ${
        coreIssueNotesTa.length > 0
          ? `முக்கியமாகக் கவனிக்க வேண்டியவை: ${coreIssueNotesTa.join(", ")}. `
          : "முக்கியப் பொருத்தங்களான ரஜ்ஜு மற்றும் வேதை நன்றாகப் பொருந்துகின்றன. "
      }${
        lordMatch
          ? "ராசி அதிபதிகள் நட்பாக/ஏற்றுக்கொள்ளப்பட்ட சேர்க்கையில் இருப்பதால் குடும்பப் புரிதல் மற்றும் சமரசத்திற்கு நல்ல ஆதரவு உள்ளது. "
          : "ராசி அதிபதிகள் மாறுபட்ட இயல்பு கொண்டவர்கள் என்பதால் இருவரின் ஜனன ஜாதக லக்ன/நவாம்சப் பலத்தையும் சரிபார்க்க வேண்டும். "
      }பொருத்த எண்ணிக்கை மட்டும் இறுதி முடிவு அல்ல; இருவரின் முழு ஜாதகம் (D1, D9), 7-ம் வீடு, தசா-புக்தி மற்றும் நேர்மையான புரிதலே முக்கியம்.`
    : `${matchedCount} out of ${totalCount} Poruthams match (${score}/${maximumScore} points), while ${unmatched.length} do not. ${
        coreIssueNotesEn.length > 0
          ? `Key checks needing attention: ${coreIssueNotesEn.join(", ")}. `
          : "Core checks (Rajju and Vedhai) pass cleanly. "
      }${
        lordMatch
          ? "Friendly Rasi lords (Rasiyathipathi match) provide meaningful support for communication and family goodwill. "
          : "Contrasting Rasi lords mean reviewing both natal charts (D1 and D9) is especially worthwhile. "
      }Remember: a Porutham count is only one traditional layer — full D1/D9 charts, 7th house strength, Dashas, and real-life alignment matter just as much.`;

  const hasBothStars = Boolean(bride && groom);

  const strengths = matched.map((m) => {
    if (hasBothStars && bride && groom) {
      const exp = buildPoruthamExplanation({
        name: m.name,
        match: true,
        locale,
        bride,
        groom,
      });
      return {
        name: isTa ? `${PORUTHAM_NAMES_TA[m.name]} (${m.name})` : m.name,
        summary: exp.reason,
      };
    }
    return {
      name: isTa ? `${PORUTHAM_NAMES_TA[m.name]} (${m.name})` : m.name,
      summary: isTa
        ? `${PORUTHAM_NAMES_TA[m.name]} பொருந்தியுள்ளது — குடும்ப ஒத்திசைவுக்கும் புரிதலுக்கும் ஆதரவு தரும்.`
        : `${m.name} matches — supports harmony and mutual comfort in this area.`,
    };
  });

  const watchouts = unmatched
    .map((m) => {
      const critical = m.name === "Rajju" || m.name === "Vedhai";
      if (hasBothStars && bride && groom) {
        const exp = buildPoruthamExplanation({
          name: m.name,
          match: false,
          locale,
          bride,
          groom,
        });
        return {
          name: isTa ? `${PORUTHAM_NAMES_TA[m.name]} (${m.name})` : m.name,
          summary: `${exp.reason} ${exp.guidance}`,
          critical,
        };
      }
      return {
        name: isTa ? `${PORUTHAM_NAMES_TA[m.name]} (${m.name})` : m.name,
        summary: isTa
          ? `${PORUTHAM_NAMES_TA[m.name]} பொருந்தவில்லை — முழு D1/D9 ஜாதக ஆய்வு மற்றும் பரஸ்பர புரிதல் மூலம் அணுகவும்.`
          : `${m.name} does not match — best reviewed alongside full D1/D9 charts and practical communication.`,
        critical,
      };
    })
    .sort((a, b) => Number(b.critical) - Number(a.critical));

  // Key Planets That Matter Most (grounded strictly in both Moon signs & Nakshatras)
  const keyPlanets: DeepPlanetInsight[] = [];

  if (bride && groom) {
    const bRashiLbl = formatRashi(bride.rashi, locale);
    const gRashiLbl = formatRashi(groom.rashi, locale);
    const bNakIdx = getNakIndex(bride.nakshatra);
    const gNakIdx = getNakIndex(groom.nakshatra);
    const bNakLbl = isTa ? NAKSHATRA_NAMES_TA[bNakIdx] : NAKSHATRA_NAMES_EN[bNakIdx];
    const gNakLbl = isTa ? NAKSHATRA_NAMES_TA[gNakIdx] : NAKSHATRA_NAMES_EN[gNakIdx];

    const bRashiLord = RASHI_LORDS[bride.rashi];
    const gRashiLord = RASHI_LORDS[groom.rashi];
    const bStarLord = NAKSHATRA_LORD_CYCLE[bNakIdx % 9];
    const gStarLord = NAKSHATRA_LORD_CYCLE[gNakIdx % 9];

    const bMeta = getPoruthamProfile(bride.nakshatra).self;
    const gMeta = getPoruthamProfile(groom.nakshatra).self;

    // 1. Moon (Chandran)
    keyPlanets.push({
      planet: GRAHA_NAMES.moon[locale],
      role: isTa ? "மனநிலை & உணர்ச்சி (ஜென்ம ராசி)" : "Mind & Emotions (Janma Rasi)",
      impact: isTa
        ? `மணமகள் ${bRashiLbl} (${bNakLbl}), மணமகன் ${gRashiLbl} (${gNakLbl}). 10 பொருத்தங்களும் சந்திரன் நின்ற இடத்திலிருந்தே கணிக்கப்படுகின்றன. ${
            rasiMatch
              ? "ராசி தூரப் பொருத்தம் உள்ளதால் உணர்ச்சி ஓட்டத்தில் இயல்பான புரிதல் இருக்கும்."
              : "ராசிப் பொருத்தம் இல்லாததால் உணர்வுகளைத் திறந்து பேசுவதும் பொறுமையும் மிக முக்கியம்."
          }`
        : `Bride is in ${bRashiLbl} (${bNakLbl}) and Groom is in ${gRashiLbl} (${gNakLbl}). All 10 Poruthams derive from Moon placement. ${
            rasiMatch
              ? "Rasi alignment supports natural emotional understanding."
              : "Since Rasi distance is unmatched, open emotional communication and patience play a bigger role."
          }`,
      tone: rasiMatch ? "positive" : "attention",
    });

    // 2. Rasi Lords (same lord vs different lords)
    if (bRashiLord === gRashiLord) {
      keyPlanets.push({
        planet: GRAHA_NAMES[bRashiLord][locale],
        role: isTa
          ? `இருவரின் பொது ராசி அதிபதி (${bRashiLbl} & ${gRashiLbl})`
          : `Shared Rasi Lord (${bRashiLbl} & ${gRashiLbl})`,
        impact: isTa
          ? `${GRAHA_NAMES[bRashiLord].ta} இரு ராசிகளுக்கும் அதிபதி — ${GRAHA_PLANET_MEANING[bRashiLord].ta} ஆகியவற்றில் ஒத்த அணுகுமுறை இருக்கும்.`
          : `${GRAHA_NAMES[bRashiLord].en} rules both Moon signs — emphasizing shared qualities around ${GRAHA_PLANET_MEANING[bRashiLord].en}.`,
        tone: "positive",
      });
    } else {
      keyPlanets.push({
        planet: `${GRAHA_NAMES[bRashiLord][locale]} & ${GRAHA_NAMES[gRashiLord][locale]}`,
        role: isTa
          ? `ராசி அதிபதிகள் (${bRashiLbl} / ${gRashiLbl})`
          : `Rasi Lords (${bRashiLbl} / ${gRashiLbl})`,
        impact: isTa
          ? `${GRAHA_NAMES[bRashiLord].ta} (${GRAHA_PLANET_MEANING[bRashiLord].ta}) மற்றும் ${GRAHA_NAMES[gRashiLord].ta} (${GRAHA_PLANET_MEANING[gRashiLord].ta}) ஆகியோரே இந்தப் பொருத்தத்தின் முக்கியக் கிரகங்கள். ${
              lordMatch
                ? "ராசி அதிபதி பொருத்தம் உள்ளதால் இது நீண்டகாலப் புரிதலுக்குப் பெரிய பலம்!"
                : "இரு அதிபதிகளின் இயல்புகளும் வேறுபடுவதால் முழு ஜாதகத்தில் இவர்களின் நிலையைப் பார்ப்பது முக்கியம்."
            }`
          : `${GRAHA_NAMES[bRashiLord].en} (${GRAHA_PLANET_MEANING[bRashiLord].en}) and ${GRAHA_NAMES[gRashiLord].en} (${GRAHA_PLANET_MEANING[gRashiLord].en}) are the biggest planetary anchors here. ${
              lordMatch
                ? "Because Rasiyathipathi matches, this pairing is a major strength for long-term harmony."
                : "Because their natural temperaments differ, checking both planets' house placements in D1/D9 is key."
            }`,
        tone: lordMatch ? "positive" : "attention",
      });
    }

    // 3. Nakshatra Lords (especially highlight if BOTH share the exact same star lord!)
    if (bStarLord === gStarLord) {
      keyPlanets.push({
        planet: GRAHA_NAMES[bStarLord][locale],
        role: isTa
          ? `இருவரின் பொது நட்சத்திர அதிபதி (${bNakLbl} & ${gNakLbl})`
          : `Shared Star Lord (${bNakLbl} & ${gNakLbl})`,
        impact: isTa
          ? `இருவரும் ${GRAHA_NAMES[bStarLord].ta} ஆதிக்கம் கொண்ட நட்சத்திரங்களில் (${bMeta.rajjuTa} / ${gMeta.rajjuTa}) பிறந்துள்ளனர். இதனால் ${GRAHA_PLANET_MEANING[bStarLord].ta} விஷயங்களில் இருவருக்கும் ஆழமான ஒற்றுமை இருக்கும்; அதே சமயம் ${
              rajjuMatch === false
                ? "ஒரே ரஜ்ஜு குழுவில் உள்ளதால் தகுதியான ஜோதிடரிடம் முழு D1/D9 ஜாதகப் பலத்தைக் கட்டாயம் சரிபார்க்கவும்."
                : "ஒരേ வேகத்தில் பிடிவாதம் வராமல் விட்டுக்கொடுத்துச் செல்வது சிறந்தது."
            }`
          : `Both stars are ruled by ${GRAHA_NAMES[bStarLord].en} (${bMeta.rajjuEn} / ${gMeta.rajjuEn}), giving strong resonance around ${GRAHA_PLANET_MEANING[bStarLord].en}. ${
              rajjuMatch === false
                ? "Because Rajju also coincides, review both full D1/D9 charts and node/house placements with a qualified astrologer."
                : "Balance shared intensity with calm listening during disagreements."
            }`,
        tone: rajjuMatch === false ? "attention" : "neutral",
      });
    } else {
      keyPlanets.push({
        planet: `${GRAHA_NAMES[bStarLord][locale]} & ${GRAHA_NAMES[gStarLord][locale]}`,
        role: isTa
          ? `நட்சத்திர அதிபதிகள் (${bNakLbl} / ${gNakLbl})`
          : `Nakshatra Lords (${bNakLbl} / ${gNakLbl})`,
        impact: isTa
          ? `மணமகளின் நட்சத்திர அதிபதி ${GRAHA_NAMES[bStarLord].ta} (${GRAHA_PLANET_MEANING[bStarLord].ta}); மணமகனின் நட்சத்திர அதிபதி ${GRAHA_NAMES[gStarLord].ta} (${GRAHA_PLANET_MEANING[gStarLord].ta}). இவர்களே பிறப்பு தசை மற்றும் மனத் தூண்டுதலை வழிநடத்துவார்கள்.`
          : `Bride's star lord is ${GRAHA_NAMES[bStarLord].en} (${GRAHA_PLANET_MEANING[bStarLord].en}), while Groom's is ${GRAHA_NAMES[gStarLord].en} (${GRAHA_PLANET_MEANING[gStarLord].en}). These lords shape early Dasha energy and inner instincts.`,
        tone: "neutral",
      });
    }
  }

  // Always include Venus & Jupiter as universal marriage indicators to check in full charts
  keyPlanets.push({
    planet: `${GRAHA_NAMES.venus[locale]} & ${GRAHA_NAMES.jupiter[locale]}`,
    role: isTa
      ? "திருமண காரகர்கள் (முழு ஜாதகத்தில் பார்க்க வேண்டியவை)"
      : "Core Marriage Significators (Check in D1 & D9)",
    impact: isTa
      ? "சுக்கிரன் அன்பு மற்றும் தாம்பத்திய இணக்கத்தையும், குரு ஞானம், பொறுமை மற்றும் குடும்ப ஆசீர்வாதத்தையும் தீர்மானிக்கிறார். 10 பொருத்தங்களை விடவும் முழு ஜாதகத்தில் குரு–சுக்கிரன் மற்றும் 7-ம் வீட்டு பலம் மிக முக்கியமானது."
      : "Venus governs affection and partnership warmth, while Jupiter governs wisdom, patience, and family blessings. In classical Jyotisha, Jupiter, Venus, and the 7th house in both full D1/D9 charts carry even more weight than star matching alone.",
    tone: "neutral",
  });

  // Actionable Next Steps
  const nextSteps: string[] = [];
  if (bride?.uncertain || groom?.uncertain) {
    nextSteps.push(
      isTa
        ? "முதலில் துல்லியமான பிறப்பு நேரத்தை உறுதி செய்யவும் — பிறப்பு நேரம் தெரியாதபோது அல்லது தோராயமாக இருக்கும்போது நட்சத்திரம்/பாதம் மாறினால் 10 பொருத்த முடிவும் மாறும்."
        : "First confirm the exact birth time — when time is unknown or approximate, a shifting star or pada can change the entire 10-Porutham result."
    );
  }
  if (rajjuMatch === false || vedhaiMatch === false) {
    nextSteps.push(
      isTa
        ? "ரஜ்ஜு / வேதை பொருந்தவில்லை என்பதால் உடனே பயப்படத் தேவையில்லை; தகுதியான ஜோதிடரிடம் ஆரோகண–அவரோகண விலக்கு, லக்னப் பொருத்தம் மற்றும் நவாம்ச (D9) பலத்தைக் கேட்டுத் தெளிவு பெறுங்கள்."
        : "Do not panic over a Rajju/Vedhai mismatch. Ask a qualified astrologer to check traditional exceptions (such as ascending/descending Rajju), Lagna compatibility, and D9 Navamsha strength."
    );
  }
  nextSteps.push(
    isTa
      ? "இருவரின் ஜனன ஜாதகத்தையும் (Jathagam தாவல்) சேர்த்துப் பார்த்து 7-ம் வீடு, செவ்வாய் நிலை, நடப்பு தசா–புக்தி மற்றும் குரு பலத்தை ஒப்பிடுங்கள்."
      : "Open the full Jathagam charts for both partners to compare the 7th house, Mars (Sevvai) placement, active Dasha–Bhukti, and Guru Bala."
  );
  nextSteps.push(
    isTa
      ? "எந்த ஜோதிடக் கணக்கும் நேர்மையான உரையாடல், குடும்ப மதிப்பீடுகள் மற்றும் பரஸ்பர மரியாதைக்கு மாற்றாகாது."
      : "No astrological score replaces honest conversations, shared values, and mutual respect between both partners and families."
  );

  const disclaimer = isTa
    ? "குறிப்பு: இது கணிக்கப்பட்ட மதிப்புகளின் அடிப்படையிலான பாரம்பரிய ஜோதிட வழிகாட்டுதல் மட்டுமே — எதிர்காலம், ஆரோக்கியம் அல்லது திருமண முடிவுக்கான உத்தரவாதம் அல்ல."
    : "Traditional astrological guidance based strictly on calculated chart values — not a guarantee of outcomes, health, or marital decisions.";

  return {
    headline,
    overview,
    scoreBand,
    strengths,
    watchouts,
    keyPlanets,
    nextSteps,
    disclaimer,
  };
}
