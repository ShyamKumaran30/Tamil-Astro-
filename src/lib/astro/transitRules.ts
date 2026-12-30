import { formatRashi, RASHI_ORDER, type RashiKey } from "@/lib/astro/i18n";
import type { ChartPayload, GrahaKey } from "@/lib/astro/types";

export interface TransitAlert {
  code:
    | "SADE_SATI"
    | "ASHTAMA_SHANI"
    | "KANTAKA_SHANI"
    | "RAHU_MOON_AXIS"
    | "GURU_BLESSING";
  severity: "info" | "caution" | "high_caution";
  titleEn: string;
  titleTa: string;
  phase?: "rising" | "peak" | "setting";
  factEn: string;
  factTa: string;
  actionsEn: string[];
  actionsTa: string[];
  avoidEn: string[];
  avoidTa: string[];
}

function signDistance(fromSign: RashiKey, toSign: RashiKey): number {
  const a = RASHI_ORDER.indexOf(fromSign);
  const b = RASHI_ORDER.indexOf(toSign);
  if (a === -1 || b === -1) return -1;
  return ((b - a + 12) % 12) + 1;
}

export function evaluateTransitAlerts(chart: ChartPayload): TransitAlert[] {
  const alerts: TransitAlert[] = [];
  const natalMoon = chart.core.rashi.name;

  const findTransit = (g: GrahaKey) =>
    chart.transits.positions.find((p) => p.graha === g);

  const tSaturn = findTransit("saturn");
  const tRahu = findTransit("rahu");
  const tJupiter = findTransit("jupiter");

  if (tSaturn) {
    const hFromMoon = signDistance(natalMoon, tSaturn.rashi);

    if (hFromMoon === 12 || hFromMoon === 1 || hFromMoon === 2) {
      const phase =
        hFromMoon === 12 ? "rising" : hFromMoon === 1 ? "peak" : "setting";
      const phaseTa =
        phase === "rising"
          ? "விரயச் சனி (தொடக்கம்)"
          : phase === "peak"
            ? "ஜென்ம சனி (உச்சம்)"
            : "பாத சனி (நிறைவு)";

      const satTa = formatRashi(tSaturn.rashi, "ta");
      const moonTa = formatRashi(natalMoon, "ta");
      alerts.push({
        code: "SADE_SATI",
        severity: phase === "peak" ? "high_caution" : "caution",
        titleEn: `7.5 Shani (Sade Sati) — ${phase.toUpperCase()} Phase`,
        titleTa: `ஏழரைச் சனி — ${phaseTa}`,
        phase,
        factEn: `Transit Saturn is in ${tSaturn.rashi} (house ${hFromMoon} from natal Moon in ${natalMoon}).`,
        factTa: `கோச்சார சனி ${satTa} ராசியில் (ஜென்ம சந்திரனான ${moonTa} ராசிக்கு ${hFromMoon}-ம் இடத்தில்) சஞ்சரிக்கிறார்.`,
        actionsEn: [
          "Lock in written timelines, budgets, and buffers before committing.",
          "Protect sleep, hydration, and steady daily output over bursts.",
          "Review open obligations rather than adding parallel commitments.",
        ],
        actionsTa: [
          "எந்தவொரு ஒப்பந்தத்திலும் எழுத்துப்பூர்வ கால அவகாசம் மற்றும் நிதி இருப்பை உறுதி செய்யவும்.",
          "தூக்கம், ஆரோக்கியம் மற்றும் சீரான அன்றாட ஒழுங்கைப் பாதுகாக்கவும்.",
          "புதிய சுமைகளைச் சேர்க்காமல் நிலுவையில் உள்ள பணிகளை நிறைவு செய்யவும்.",
        ],
        avoidEn: [
          "Impulsive job exits, co-signed debt, or verbal-only agreements.",
        ],
        avoidTa: [
          "அவசரமாக வேலையை விடுவது, ஜாமீன் கையெழுத்து போடுவது, வாய்மொழி ஒப்பந்தங்கள்.",
        ],
      });
    } else if (hFromMoon === 8) {
      alerts.push({
        code: "ASHTAMA_SHANI",
        severity: "high_caution",
        titleEn: "Ashtama Shani (8th-House Saturn Transit)",
        titleTa: "அஷ்டம சனி (8-ம் வீட்டில் சனி சஞ்சாரம்)",
        factEn: `Transit Saturn is in ${tSaturn.rashi} (8th from natal Moon in ${natalMoon}).`,
        factTa: `கோச்சார சனி ${formatRashi(tSaturn.rashi, "ta")} ராசியில் (சந்திரனுக்கு 8-ம் இடத்தில்) உள்ளார்.`,
        actionsEn: [
          "Keep emergency reserves liquid and double-check compliance/contracts.",
          "Prioritize rest and conservative pacing.",
        ],
        actionsTa: [
          "அவசர நிதி இருப்பை வைத்திருக்கவும்; ஆவணங்களை இருமுறை சரிபார்க்கவும்.",
          "ஓய்வுக்கு முன்னுரிமை அளித்து நிதானமாகச் செயல்படவும்.",
        ],
        avoidEn: ["Leveraged speculation or rushing high-stakes negotiations."],
        avoidTa: ["அதிக ரிஸ்க் முதலீடுகள் மற்றும் அவசர முடிவுகளைத் தவிர்க்கவும்."],
      });
    } else if (hFromMoon === 4 || hFromMoon === 7 || hFromMoon === 10) {
      alerts.push({
        code: "KANTAKA_SHANI",
        severity: "caution",
        titleEn: `Kantaka Shani (${hFromMoon}th-House Saturn Transit)`,
        titleTa: `கண்டக சனி (${hFromMoon}-ம் இடத்தில் சனி)`,
        factEn: `Transit Saturn is in ${tSaturn.rashi} (house ${hFromMoon} from natal Moon in ${natalMoon}).`,
        factTa: `கோச்சார சனி ${formatRashi(tSaturn.rashi, "ta")} ராசியில் (${formatRashi(natalMoon, "ta")} சந்திரனுக்கு ${hFromMoon}-ம் வீட்டில்) உள்ளார்.`,
        actionsEn: [
          "Clarify expectations in writing at work and at home.",
          "Track deliverables in milestones to counter perceived friction.",
        ],
        actionsTa: [
          "பணியிடத்திலும் குடும்பத்திலும் எதிர்பார்ப்புகளைத் தெளிவாகப் பேசி உறுதிப்படுத்தவும்.",
          "பணிகளைச் சிறு இலக்குகளாகப் பிரித்துச் செயல்படுத்தவும்.",
        ],
        avoidEn: ["Reacting to tone shifts before verifying facts."],
        avoidTa: ["உண்மை நிலையை அறியாமல் உணர்ச்சிவசப்பட்டுப் பதில் அளிப்பதைத் தவிர்க்கவும்."],
      });
    }
  }

  if (tRahu) {
    const hFromMoon = signDistance(natalMoon, tRahu.rashi);
    if (hFromMoon === 1 || hFromMoon === 7) {
      alerts.push({
        code: "RAHU_MOON_AXIS",
        severity: "caution",
        titleEn: "Rahu–Moon Axis Transit",
        titleTa: "ராகு–சந்திரன் அச்சு சஞ்சாரம்",
        factEn: `Transit Rahu is in ${tRahu.rashi} (house ${hFromMoon} from natal Moon in ${natalMoon}).`,
        factTa: `கோச்சார ராகு ${formatRashi(tRahu.rashi, "ta")} ராசியில் (சந்திரனுக்கு ${hFromMoon}-ம் இடத்தில்) உள்ளார்.`,
        actionsEn: [
          "Apply a 24-hour pause to major purchases and emotional replies.",
          "Anchor decisions to measurable criteria.",
        ],
        actionsTa: [
          "பெரிய கொள்முதல்கள் மற்றும் உணர்ச்சிப்பூர்வமான பதில்களுக்கு 24 மணி நேரம் அவகாசம் எடுத்துக் கொள்ளவும்.",
          "தெளிவான அளவுகோல்களின் அடிப்படையில் முடிவு எடுக்கவும்.",
        ],
        avoidEn: ["Chasing hype or acting on unverified claims."],
        avoidTa: ["வதந்திகளை நம்பி அவசர முடிவு எடுப்பதைத் தவிர்க்கவும்."],
      });
    }
  }

  if (tJupiter) {
    const hFromMoon = signDistance(natalMoon, tJupiter.rashi);
    if ([2, 5, 7, 9, 11].includes(hFromMoon)) {
      alerts.push({
        code: "GURU_BLESSING",
        severity: "info",
        titleEn: `Guru Bala — Favourable Jupiter (${hFromMoon}th from Moon)`,
        titleTa: `குரு பலம் — சுப குரு பார்வை (${hFromMoon}-ம் இடம்)`,
        factEn: `Transit Jupiter in ${tJupiter.rashi} is ${hFromMoon}th from natal Moon (${natalMoon}), supporting mentorship and steady expansion.`,
        factTa: `கோச்சார குரு ${formatRashi(tJupiter.rashi, "ta")} ராசியில் (சந்திரனுக்கு ${hFromMoon}-ம் இடத்தில்) சஞ்சரிப்பதால் நற்பலன்கள் கூடும்.`,
        actionsEn: [
          "Initiate learning, advisory conversations, and long-term constructive plans during Shubha Muhurta.",
        ],
        actionsTa: [
          "சுப நேரங்களில் கல்வி, ஆலோசனை மற்றும் நீண்டகால நற்பணிகளைத் தொடங்கலாம்.",
        ],
        avoidEn: ["Over-promising timelines without checking practical capacity."],
        avoidTa: ["நடைமுறைச் சாத்தியங்களை மீறி வாக்குறுதி அளிப்பதைத் தவிர்க்கவும்."],
      });
    }
  }

  return alerts;
}
