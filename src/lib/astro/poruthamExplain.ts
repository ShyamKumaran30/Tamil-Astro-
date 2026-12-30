import { formatRashi, RASHI_ORDER, type RashiKey } from "@/lib/astro/i18n";
import {
  NAKSHATRA_NAMES_EN,
  NAKSHATRA_NAMES_TA,
} from "@/lib/astro/panchangam";
import { getPoruthamProfile } from "@/lib/astro/poruthamData";

export type PoruthamCanonicalKey =
  | "Dinam"
  | "Ganam"
  | "Mahendram"
  | "Sthree Deergham"
  | "Yoni"
  | "Rasi"
  | "Rasiyathipathi"
  | "Vasyam"
  | "Rajju"
  | "Vedhai";

export interface PoruthamExplanation {
  meaning: string;
  comparisonBasis: string;
  reason: string;
  guidance: string;
}

const RASHI_LORDS_LABEL: Record<RashiKey, { en: string; ta: string }> = {
  Mesha: { en: "Sevvai (Mars)", ta: "செவ்வாய்" },
  Vrishabha: { en: "Sukran (Venus)", ta: "சுக்கிரன்" },
  Mithuna: { en: "Bhuthan (Mercury)", ta: "புதன்" },
  Karka: { en: "Chandran (Moon)", ta: "சந்திரன்" },
  Simha: { en: "Suryan (Sun)", ta: "சூரியன்" },
  Kanya: { en: "Bhuthan (Mercury)", ta: "புதன்" },
  Tula: { en: "Sukran (Venus)", ta: "சுக்கிரன்" },
  Vrishchika: { en: "Sevvai (Mars)", ta: "செவ்வாய்" },
  Dhanus: { en: "Guru (Jupiter)", ta: "குரு" },
  Makara: { en: "Shani (Saturn)", ta: "சனி" },
  Kumbha: { en: "Shani (Saturn)", ta: "சனி" },
  Meena: { en: "Guru (Jupiter)", ta: "குரு" },
};

function getNakIdx(name: string): number {
  const clean = name.replace(/\s+/g, "").toLowerCase();
  const idx = NAKSHATRA_NAMES_EN.findIndex(
    (n) => n.replace(/\s+/g, "").toLowerCase() === clean
  );
  return idx >= 0 ? idx : 0;
}

/** 1-based circular distance from bride to groom (1..max). */
function distance1Based(fromIdx: number, toIdx: number, max: number): number {
  return ((toIdx - fromIdx + max) % max) + 1;
}

/**
 * Produces respectful, non-fear-based, bilingual (en / ta) detailed explanations
 * grounded in both Moon stars, Rasis, lords, Rajju/Gana/Yoni metadata, and the
 * authoritative match boolean from the matching engine (never alters the verdict).
 */
export function buildPoruthamExplanation(params: {
  name: PoruthamCanonicalKey;
  match: boolean;
  locale: "en" | "ta";
  bride: { rashi: RashiKey; nakshatra: string; pada: 1 | 2 | 3 | 4 };
  groom: { rashi: RashiKey; nakshatra: string; pada: 1 | 2 | 3 | 4 };
}): PoruthamExplanation {
  const { name, match, locale, bride, groom } = params;
  const isTa = locale === "ta";

  const bNakIdx = getNakIdx(bride.nakshatra);
  const gNakIdx = getNakIdx(groom.nakshatra);
  const starCount = distance1Based(bNakIdx, gNakIdx, 27);
  const bNakLabel = isTa ? NAKSHATRA_NAMES_TA[bNakIdx] : NAKSHATRA_NAMES_EN[bNakIdx];
  const gNakLabel = isTa ? NAKSHATRA_NAMES_TA[gNakIdx] : NAKSHATRA_NAMES_EN[gNakIdx];

  const bRashiIdx = RASHI_ORDER.indexOf(bride.rashi);
  const gRashiIdx = RASHI_ORDER.indexOf(groom.rashi);
  const rashiCount = distance1Based(
    bRashiIdx >= 0 ? bRashiIdx : 0,
    gRashiIdx >= 0 ? gRashiIdx : 0,
    12
  );
  const bRashiLabel = formatRashi(bride.rashi, locale);
  const gRashiLabel = formatRashi(groom.rashi, locale);

  const bMeta = getPoruthamProfile(bride.nakshatra).self;
  const gMeta = getPoruthamProfile(groom.nakshatra).self;
  const bLord = RASHI_LORDS_LABEL[bride.rashi][locale];
  const gLord = RASHI_LORDS_LABEL[groom.rashi][locale];

  switch (name) {
    case "Dinam": {
      const basis = isTa
        ? `மணமகள் (${bNakLabel}) முதல் மணமகன் (${gNakLabel}) வரை: ${starCount}-ம் நட்சத்திரம்`
        : `Count from Bride (${bNakLabel}) to Groom (${gNakLabel}): ${starCount}th star`;
      const meaning = isTa
        ? "அன்றாட வாழ்வில் ஒத்துழைப்பு, மன அமைதி, பரஸ்பர புரிதல் மற்றும் நலமான வாழ்க்கை ஓட்டத்தைக் குறிக்கிறது."
        : "Reflects daily harmony, mutual understanding, steady routines, and overall well-being in shared life.";
      const reason = match
        ? isTa
          ? `${bNakLabel}-இலிருந்து ${gNakLabel} ${starCount}-ம் நட்சத்திரமாக வருவதால் பாரம்பரிய தாரா/தினப் பொருத்த விதியின்படி அன்றாட ஒத்திசைவு சிறப்பாகக் கணிக்கப்பட்டுள்ளது.`
          : `Because ${gNakLabel} is the ${starCount}th star from ${bNakLabel}, traditional Dina/Tara rules indicate smooth daily rhythm and mutual support.`
        : isTa
          ? `${bNakLabel}-இலிருந்து ${gNakLabel} ${starCount}-ம் நட்சத்திரமாக உள்ளது; இது பொதுவான சுப தின எண்ணிக்கைகளில் (2, 4, 6, 8, 9, 11, 13, 15, 18, 20, 24, 26) இல்லாததால் தினப் பொருத்தம் இல்லை எனக் காட்டப்படுகிறது.`
          : `At the ${starCount}th star from ${bNakLabel}, ${gNakLabel} falls outside the primary Dina counts (2, 4, 6, 8, 9, 11, 13, 15, 18, 20, 24, 26), so Dina Porutham is marked No Match.`;
      const guidance = isTa
        ? match
          ? "நல்ல தினப் பொருத்தம்; அன்றாட தொடர்பு மற்றும் குடும்ப ஒத்துழைப்புக்கு ஆதரவாக இருக்கும்."
          : "தினப் பொருத்தம் இல்லாவிட்டாலும், பாதம்/லக்ன/நவாம்சப் பலம் மற்றும் பிற முக்கியப் பொருத்தங்கள் நன்றாக இருந்தால் ஜோதிடர் ஆலோசனை மூலம் பரிசீலிக்கலாம்."
        : match
          ? "Supports harmonious everyday habits and calm communication."
          : "Traditional practice checks full D1/D9 charts and other strong matches (such as Rajju, Rasi, and Rasiyathipathi) when Dina does not match.";
      return { meaning, comparisonBasis: basis, reason, guidance };
    }

    case "Ganam": {
      const basis = isTa
        ? `மணமகள்: ${bMeta.ganaTa} · மணமகன்: ${gMeta.ganaTa}`
        : `Bride: ${bMeta.ganaEn} Gana · Groom: ${gMeta.ganaEn} Gana`;
      const meaning = isTa
        ? "குணநலன், சிந்தனை முறை, கோபத்தைக் கையாளும் விதம் மற்றும் உணர்ச்சிப் பொருத்தத்தைக் குறிக்கிறது."
        : "Compares natural temperament, mindset, emotional reactions, and day-to-day outlook.";
      const same = bMeta.ganaEn === gMeta.ganaEn;
      const reason = match
        ? isTa
          ? same
            ? `இருவருமே ${bMeta.ganaTa} என்பதால் இயல்பு, அணுகுமுறை மற்றும் உணர்ச்சி வேகம் ஆகியவற்றில் நல்ல ஒற்றுமை இருக்கும்.`
            : `${bMeta.ganaTa} மற்றும் ${gMeta.ganaTa} இணக்கம் பாரம்பரிய கணப் பொருத்த விதியின்படி ஏற்றுக்கொள்ளப்பட்ட அமைப்பாகும்.`
          : same
            ? `Both belong to ${bMeta.ganaEn} Gana, showing naturally aligned temperament and lifestyle expectations.`
            : `${bMeta.ganaEn} and ${gMeta.ganaEn} form an accepted pairing under traditional Tamil Gana rules.`
        : isTa
          ? `${bMeta.ganaTa} மற்றும் ${gMeta.ganaTa} வெவ்வேறு உணர்ச்சி அணுகுமுறைகளைக் கொண்டவை என்பதால் பொது விதியின்படி கணப் பொருத்தம் இல்லை எனக் காட்டப்படுகிறது.`
          : `${bMeta.ganaEn} and ${gMeta.ganaEn} Ganas carry distinct temperamental styles, so the standard Gana rule marks No Match.`;
      const guidance = isTa
        ? match
          ? "மனநிலை மற்றும் பழக்கவழக்கங்களில் பரஸ்பர புரிதல் எளிதாக அமையும்."
          : "சில ஜோதிடர்கள் நட்சத்திர தூரம் (>14) அல்லது சுப கிரகப் பார்வை இருந்தால் விலக்கு தருவார்கள்; முழு ஜாதகத்தைப் பார்க்கவும்."
        : match
          ? "Helps both partners relate easily in expectations and communication."
          : "When Gana differs, mindful communication and checking full chart aspects/exceptions with an astrologer is traditionally advised.";
      return { meaning, comparisonBasis: basis, reason, guidance };
    }

    case "Mahendram": {
      const basis = isTa
        ? `மணமகள் முதல் மணமகன் வரை: ${starCount}-ம் நட்சத்திரம் (சுப எண்கள்: 4, 7, 10, 13, 16, 19, 22, 25)`
        : `Count from Bride to Groom: ${starCount}th star (matched counts: 4, 7, 10, 13, 16, 19, 22, 25)`;
      const meaning = isTa
        ? "குடும்ப வளர்ச்சி, செழிப்பு, பாதுகாப்பு உணர்வு மற்றும் நீண்டகால நிலைத்தன்மையைக் குறிக்கிறது."
        : "Traditionally associated with family growth, mutual nurturing, prosperity, and lasting security.";
      const reason = match
        ? isTa
          ? `${bNakLabel}-இலிருந்து ${gNakLabel} ${starCount}-ம் நட்சத்திரமாக வருவதால் மகேந்திரப் பொருத்த எண்ணிக்கையில் நேராகப் பொருந்துகிறது.`
          : `${gNakLabel} is the ${starCount}th star from ${bNakLabel}, which falls directly in the traditional Mahendram set.`
        : isTa
          ? `${bNakLabel}-இலிருந்து ${gNakLabel} ${starCount}-ம் நட்சத்திரமாக உள்ளதால் மகேந்திர எண்ணிக்கைகளில் (4, 7, 10, 13, 16, 19, 22, 25) வரவில்லை.`
          : `${gNakLabel} is the ${starCount}th star from ${bNakLabel}, which is outside the classic Mahendram counts (4, 7, 10, 13, 16, 19, 22, 25).`;
      const guidance = isTa
        ? match
          ? "குடும்ப வளர்ச்சி மற்றும் நன்மைகளுக்கு ஆதரவான அமைப்பு."
          : "மகேந்திரம் ஒரு துணைப் பொருத்தமாகக் கருதப்படுகிறது; 5-ம் வீடு, குரு பலம் மற்றும் நவாம்சம் ஆகியவற்றையும் சேர்த்துப் பார்ப்பது வழக்கம்."
        : match
          ? "Traditionally supportive for family prosperity and stability."
          : "Mahendram is commonly treated as a supportive factor; astrologers also inspect the 5th house, Jupiter, and D9 chart.";
      return { meaning, comparisonBasis: basis, reason, guidance };
    }

    case "Sthree Deergham": {
      const basis = isTa
        ? `மணமகள் முதல் மணமகன் வரை: ${starCount}-ம் நட்சத்திரம் (பொது விதி: 13-க்கு மேல்)`
        : `Count from Bride to Groom: ${starCount}th star (standard rule: > 13th star)`;
      const meaning = isTa
        ? "நீண்டகால வளம், குடும்ப மகிழ்ச்சி மற்றும் பரஸ்பர நல்வாழ்வை அளவிடும் பாரம்பரியப் பொருத்தம்."
        : "Traditionally represents long-term prosperity, domestic harmony, and sustained goodwill.";
      const reason = match
        ? isTa
          ? `${bNakLabel}-இலிருந்து ${gNakLabel} ${starCount}-ம் நட்சத்திரமாக இருப்பதால் ஸ்திரீ தீர்க்கப் பொருத்த விதியின்படி பொருந்துகிறது.`
          : `${gNakLabel} sits at the ${starCount}th star from ${bNakLabel}, satisfying the traditional Sthree Deergham distance rule.`
        : isTa
          ? `${bNakLabel}-இலிருந்து ${gNakLabel} ${starCount}-ம் நட்சத்திரமாக மட்டுமே உள்ளதால் குறைந்தபட்ச தூர விதியை (13-க்கு மேல்) பூர்த்தி செய்யவில்லை.`
          : `${gNakLabel} is only the ${starCount}th star from ${bNakLabel}, below the standard Sthree Deergham threshold (> 13th star).`;
      const guidance = isTa
        ? match
          ? "நீண்டகால நலமும் குடும்ப செழிப்பும் பெருகும் எனப் பாரம்பரியம் கூறுகிறது."
          : "இது துணைப் பொருத்தமே; ரஜ்ஜு, ராசி மற்றும் லக்ன பலம் நன்றாக இருந்தால் இதற்கான விலக்குகளை ஜோதிடர் சரிபார்ப்பார்."
        : match
          ? "Favourable indicator for lasting household well-being in traditional matching."
          : "A supportive check; full chart strength and core matches (Rajju, Rasi, Rasiyathipathi) are weighed alongside it.";
      return { meaning, comparisonBasis: basis, reason, guidance };
    }

    case "Yoni": {
      const basis = isTa
        ? `மணமகள்: ${bMeta.yoniTa} · மணமகன்: ${gMeta.yoniTa}`
        : `Bride: ${bMeta.yoniEn} · Groom: ${gMeta.yoniEn}`;
      const meaning = isTa
        ? "நெருக்கம், அன்பு, உடல்/உணர்ச்சி ஒத்திசைவு மற்றும் இயற்கையான ஈர்ப்பைக் குறிக்கிறது."
        : "Reflects natural affinity, physical/emotional comfort, and instinctive harmony between partners.";
      const reason = match
        ? isTa
          ? `${bMeta.yoniTa} (${bNakLabel}) மற்றும் ${gMeta.yoniTa} (${gNakLabel}) யோனி இணைப்புகள் நண்பர்கள் அல்லது நடுநிலையான இணக்கத்தில் உள்ளதால் யோனிப் பொருத்தம் பொருந்துகிறது.`
          : `${bMeta.yoniEn} (${bNakLabel}) and ${gMeta.yoniEn} (${gNakLabel}) form a compatible or harmonious Yoni pairing under traditional tables.`
        : isTa
          ? `${bMeta.yoniTa} (${bNakLabel}) மற்றும் ${gMeta.yoniTa} (${gNakLabel}) யோனி சின்னங்கள் பாரம்பரிய அட்டவணையில் எதிரி அல்லது குறைந்த இணக்கம் கொண்டவையாக வகைப்படுத்தப்பட்டுள்ளதால் பொருந்தவில்லை எனக் காட்டப்படுகிறது.`
          : `${bMeta.yoniEn} (${bNakLabel}) and ${gMeta.yoniEn} (${gNakLabel}) fall in a contrasting or lower-affinity Yoni pair in the traditional table, so Yoni is marked No Match.`;
      const guidance = isTa
        ? match
          ? "அன்பும் இயல்பான நெருக்கமும் மேம்பட உதவும் அமைப்பு."
          : "இதனால் தவறான முடிவு எடுக்கத் தேவையில்லை; 7-ம் வீடு, சுக்கிரன் நிலை மற்றும் இருவரின் பரஸ்பர மதிப்பும் முக்கியமானவை."
        : match
          ? "Supports affectionate comfort and mutual closeness."
          : "Avoid drawing harsh conclusions from one factor; Venus, the 7th house, and D9 chart are reviewed together.";
      return { meaning, comparisonBasis: basis, reason, guidance };
    }

    case "Rasi": {
      const basis = isTa
        ? `மணமகள்: ${bRashiLabel} → மணமகன்: ${gRashiLabel} (${rashiCount}-ம் ராசி)`
        : `Bride: ${bRashiLabel} → Groom: ${gRashiLabel} (${rashiCount}th sign)`;
      const meaning = isTa
        ? "உள்ளுணர்வு, குடும்ப மனநிலை, கருத்துப் பரிமாற்றம் மற்றும் நீண்டகால உறவுப் பிணைப்பைக் குறிக்கிறது."
        : "Compares Moon-sign alignment for emotional connection, family harmony, and shared direction.";
      const reason = match
        ? isTa
          ? `${bRashiLabel}-இலிருந்து ${gRashiLabel} ${rashiCount}-ம் இடமாக அமைவதால் பாரம்பரிய ராசிப் பொருத்த விதியின்படி (எ.கா. 1, 7, 9, 10, 11 போன்றவை) நல்ல பொருத்தமாகக் கருதப்படுகிறது.`
          : `${gRashiLabel} is the ${rashiCount}th sign from ${bRashiLabel}, which is a harmonious Rasi axis in Tamil matching (such as 1, 7, 9, 10, or 11).`
        : isTa
          ? `${bRashiLabel}-இலிருந்து ${gRashiLabel} ${rashiCount}-ம் இடமாக வருவதால் பொதுவான ராசிப் பொருத்த விதியின்படி (2, 3, 4, 5, 6, 8, 12 போன்றவை) சற்று மாறுபட்ட அணுகுமுறை இருக்கலாம்.`
          : `${gRashiLabel} is the ${rashiCount}th sign from ${bRashiLabel}, a pairing that traditionally requires closer attention to emotional differences.`;
      const guidance = isTa
        ? match
          ? "குடும்ப வாழ்வில் நல்ல உணர்ச்சி இணக்கம் மற்றும் புரிதலைத் தரும்."
          : "ராசியாதிபதி நட்பாக இருந்தால் (ராசி அதிபதி பொருத்தம்) அல்லது ஏக ராசி விலக்கு இருந்தால் சிரமம் குறையும்."
        : match
          ? "Indicates strong emotional grounding between both Moon signs."
          : "Friendly Rasi lords (Rasiyathipathi match) traditionally soften a contrasting Rasi count.";
      return { meaning, comparisonBasis: basis, reason, guidance };
    }

    case "Rasiyathipathi": {
      const basis = isTa
        ? `மணமகள் அதிபதி: ${bLord} (${bRashiLabel}) · மணமகன் அதிபதி: ${gLord} (${gRashiLabel})`
        : `Bride's lord: ${bLord} (${bRashiLabel}) · Groom's lord: ${gLord} (${gRashiLabel})`;
      const meaning = isTa
        ? "இரு குடும்பங்களின் சிந்தனை ஒற்றுமை, மனப்பொருத்தம் மற்றும் நீண்டகால ஆதரவை ராசி அதிபதிகள் மூலம் அளவிடுகிறது."
        : "Evaluates natural friendship between the rulers of both Moon signs for family understanding and lasting goodwill.";
      const reason = match
        ? isTa
          ? `${bLord} மற்றும் ${gLord} ஆகியோர் பாரம்பரிய விதிப்படி நட்பு / சம / ஏற்றுக்கொள்ளப்பட்ட சேர்க்கையில் உள்ளதால் ராசி அதிபதி பொருத்தம் பொருந்துகிறது.`
          : `${bLord} and ${gLord} form a friendly or accepted planetary pairing under traditional rules, so Rasiyathipathi matches.`
        : isTa
          ? `${bLord} மற்றும் ${gLord} ஆகியோரின் இயல்புகள் மாறுபட்டவையாக (பகை சேர்க்கை) கணிக்கப்படுவதால் ராசி அதிபதி பொருத்தம் இல்லை எனக் காட்டப்படுகிறது.`
          : `${bLord} and ${gLord} are classified as contrasting/enemy planets in standard friendship tables, so Rasiyathipathi is marked No Match.`;
      const guidance = isTa
        ? match
          ? "இரு குடும்பங்களுக்கு இடையேயான ஒற்றுமை மற்றும் ஆலோசனைகளுக்கு வலிமை சேர்க்கும்."
          : "இருவரின் ஜனன ஜாதகத்தில் ராசி அதிபதிகள் அமர்ந்துள்ள வீடு மற்றும் நவாம்ச நிலையையும் சேர்த்துப் பார்ப்பது சிறந்தது."
        : match
          ? "Supports cordial relationships and shared long-term outlook."
          : "Astrologers also inspect temporary friendship (Tatkalika Maitri) in both natal charts before concluding.";
      return { meaning, comparisonBasis: basis, reason, guidance };
    }

    case "Vasyam": {
      const basis = isTa
        ? `மணமகள் ராசி: ${bRashiLabel} · மணமகன் ராசி: ${gRashiLabel}`
        : `Bride's Rasi: ${bRashiLabel} · Groom's Rasi: ${gRashiLabel}`;
      const meaning = isTa
        ? "இருவருக்கு இடையே உள்ள இயல்பான ஈர்ப்பு, அன்பு மற்றும் விட்டுக்கொடுக்கும் தன்மையைக் குறிக்கிறது."
        : "Indicates natural mutual magnetism, affection, and willingness to support one another.";
      const reason = match
        ? isTa
          ? `${bRashiLabel} மற்றும் ${gRashiLabel} ராசிகள் பாரம்பரிய வசிய ஜோடி அட்டவணையில் உள்ளதால் வசியப் பொருத்தம் பொருந்துகிறது.`
          : `${bRashiLabel} and ${gRashiLabel} appear in the traditional Vasyam pair list, indicating natural attraction.`
        : isTa
          ? `${bRashiLabel} மற்றும் ${gRashiLabel} பாரம்பரிய வசிய ஜோடி அட்டவணையில் நேரடியாக இல்லாததால் வசியப் பொருத்தம் இல்லை எனக் காட்டப்படுகிறது.`
          : `${bRashiLabel} and ${gRashiLabel} are not a direct Vasyam pair in the classical Moon-sign table.`;
      const guidance = isTa
        ? match
          ? "இருவருக்கு இடையேயான பாசம் மற்றும் ஈர்ப்பிற்கு நல்ல ஆதரவு."
          : "வசியம் இல்லாதது பெரிய தடையல்ல; ராசி, ராசி அதிபதி மற்றும் அன்றாட பரஸ்பர அன்பே முதன்மையானது."
        : match
          ? "Adds warmth and natural mutual affinity to the bond."
          : "Missing Vasyam is generally considered minor when core matches and real-life understanding are strong.";
      return { meaning, comparisonBasis: basis, reason, guidance };
    }

    case "Rajju": {
      const basis = isTa
        ? `மணமகள்: ${bMeta.rajjuTa} · மணமகன்: ${gMeta.rajjuTa}`
        : `Bride: ${bMeta.rajjuEn} · Groom: ${gMeta.rajjuEn}`;
      const meaning = isTa
        ? "தமிழ் 10 பொருத்தங்களில் மிக முக்கியமானதாகக் கருதப்படும் ரஜ்ஜுப் பொருத்தம்; இரு நட்சத்திரங்களும் ஒரே ரஜ்ஜு குழுவில் உள்ளதா என்பதைச் சரிபார்க்கிறது."
        : "One of the core checks in Tamil 10-Porutham; checks whether both birth stars fall into different Rajju groups.";
      const reason = match
        ? isTa
          ? `${bNakLabel} (${bMeta.rajjuTa}) மற்றும் ${gNakLabel} (${gMeta.rajjuTa}) வெவ்வேறு ரஜ்ஜு குழுக்களில் உள்ளதால் ரஜ்ஜு தோஷம் இல்லை — பொருத்தம் நன்றாக உள்ளது.`
          : `${bNakLabel} (${bMeta.rajjuEn}) and ${gNakLabel} (${gMeta.rajjuEn}) belong to different Rajju groups, so there is no Rajju conflict.`
        : isTa
          ? `${bNakLabel} மற்றும் ${gNakLabel} இரண்டும் ஒரே ரஜ்ஜு குழுவில் (${bMeta.rajjuTa}) வருவதால் பாரம்பரிய விதிப்படி ரஜ்ஜுப் பொருத்தம் இல்லை எனக் காட்டப்படுகிறது.`
          : `Both ${bNakLabel} and ${gNakLabel} belong to the same Rajju group (${bMeta.rajjuEn}), so standard rules flag a Rajju mismatch.`;
      const guidance = isTa
        ? match
          ? "ரஜ்ஜுப் பொருத்தம் திருப்திகரமாக உள்ளது."
          : "இதனால் பயப்படத் தேவையில்லை; சில பாரம்பரியங்களில் ஆரோகண/அவரோகண வேறுபாடு, ராசி அதிபதி மற்றும் நவாம்ச பலம் போன்ற விலக்குகள் உள்ளன — தகுதியான ஜோதிடரிடம் முழு ஜாதகத்தைப் பரிசீலிக்கவும்."
        : match
          ? "Rajju check passes cleanly under traditional rules."
          : "Traditional guidance only — never treat this as a prediction of harm. Some lineages evaluate ascending/descending exceptions, Rasiyathipathi, and D9 charts with a qualified astrologer.";
      return { meaning, comparisonBasis: basis, reason, guidance };
    }

    case "Vedhai": {
      const basis = isTa
        ? `மணமகள்: ${bNakLabel} · மணமகன்: ${gNakLabel}`
        : `Bride: ${bNakLabel} · Groom: ${gNakLabel}`;
      const meaning = isTa
        ? "இரு நட்சத்திரங்களுக்கு இடையே பாரம்பரிய வேதை (எதிர்முனைத் தடங்கல்) இணைப்பு உள்ளதா என்பதைச் சரிபார்க்கும் முக்கியப் பொருத்தம்."
        : "A key compatibility check verifying that the two birth stars do not form a classical Vedhai (friction) pair.";
      const reason = match
        ? isTa
          ? `${bNakLabel} மற்றும் ${gNakLabel} ஆகியவை பாரம்பரிய வேதை நட்சத்திர ஜோடிகளில் வரவில்லை என்பதால் வேதைப் பொருத்தம் நன்றாகப் பொருந்துகிறது.`
          : `${bNakLabel} and ${gNakLabel} do not form a classical Vedhai pair, so there is no Vedhai friction flagged.`
        : isTa
          ? `${bNakLabel} மற்றும் ${gNakLabel} ஆகியவை பாரம்பரிய வேதை நட்சத்திர ஜோடியாகக் குறிப்பிடப்படுவதால் வேதைப் பொருத்தம் இல்லை எனக் காட்டப்படுகிறது.`
          : `${bNakLabel} and ${gNakLabel} are listed as a classical Vedhai pair in traditional Tamil star tables.`;
      const guidance = isTa
        ? match
          ? "நட்சத்திர வேதைத் தடை எதுவும் இல்லை."
          : "இதை பயமாக எடுத்துக்கொள்ள வேண்டாம்; முழு D1/D9 ஜாதகக் கட்டங்கள் மற்றும் சுப குரு பார்வையைத் தகுதியான ஜோதிடருடன் சேர்ந்து பார்க்கவும்."
        : match
          ? "Passes cleanly with no classical star-pair conflict."
          : "Traditional guidance only — review complete D1/D9 natal charts and benefic aspects with a qualified astrologer.";
      return { meaning, comparisonBasis: basis, reason, guidance };
    }
  }
}
