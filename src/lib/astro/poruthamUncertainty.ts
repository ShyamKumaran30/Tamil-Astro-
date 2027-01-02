import { formatNakshatra, formatRashi, type RashiKey } from "@/lib/astro/i18n";
import { localToUtcIso } from "@/lib/astro/normalizeInput";
import { computeMoonStarQuick } from "@/lib/astro/vedicEngine";

export interface UncertaintyInfo {
  uncertain: boolean;
  rashiMayChange: boolean;
  nakshatraMayChange: boolean;
  padaMayChange: boolean;
  alternateRashis: RashiKey[];
  alternateNakshatras: string[];
  alternateStarPadas: string[];
  scanWindowLabelEn: string | null;
  scanWindowLabelTa: string | null;
  messageEn: string | null;
  messageTa: string | null;
}

const FULL_DAY_SAMPLE_TIMES = [
  "00:00",
  "02:00",
  "04:00",
  "06:00",
  "08:00",
  "10:00",
  "12:00",
  "14:00",
  "16:00",
  "18:00",
  "20:00",
  "22:00",
  "23:59",
];

/**
 * Checks whether Moon Rasi, Nakshatra, or Pada can change when birth time is
 * approximate (±1 hour) or unknown (full 24-hour calendar day 00:00–23:59
 * in the birthplace timezone, independent of any arbitrary time input).
 */
export function checkMoonUncertainty(params: {
  baseMoon: ReturnType<typeof computeMoonStarQuick>;
  birthDate: string;
  birthUtcIso: string;
  timezone: string;
  precision: "exact" | "approximate" | "unknown";
}): UncertaintyInfo {
  const { baseMoon, birthDate, birthUtcIso, timezone, precision } = params;

  if (precision === "exact") {
    return {
      uncertain: false,
      rashiMayChange: false,
      nakshatraMayChange: false,
      padaMayChange: false,
      alternateRashis: [],
      alternateNakshatras: [],
      alternateStarPadas: [],
      scanWindowLabelEn: null,
      scanWindowLabelTa: null,
      messageEn: null,
      messageTa: null,
    };
  }

  const rashiSet = new Set<RashiKey>([baseMoon.rashi]);
  const nakSet = new Set<string>([baseMoon.nakshatra]);
  const padaSet = new Set<string>([`${baseMoon.nakshatra} P${baseMoon.pada}`]);

  const sampleUtcs: string[] = [];

  if (precision === "unknown") {
    for (const hhmm of FULL_DAY_SAMPLE_TIMES) {
      sampleUtcs.push(localToUtcIso(birthDate, hhmm, timezone));
    }
  } else {
    const baseMs = new Date(birthUtcIso).getTime();
    for (const deltaMin of [-60, -30, 30, 60]) {
      sampleUtcs.push(new Date(baseMs + deltaMin * 60_000).toISOString());
    }
  }

  for (const utcIso of sampleUtcs) {
    const m = computeMoonStarQuick(utcIso, "lahiri");
    rashiSet.add(m.rashi);
    nakSet.add(m.nakshatra);
    padaSet.add(`${m.nakshatra} P${m.pada}`);
  }

  const alternateRashis = Array.from(rashiSet);
  const alternateNakshatras = Array.from(nakSet);
  const alternateStarPadas = Array.from(padaSet);

  const rashiMayChange = alternateRashis.length > 1;
  const nakshatraMayChange = alternateNakshatras.length > 1;
  const padaMayChange = alternateStarPadas.length > 1;
  const uncertain = rashiMayChange || nakshatraMayChange || padaMayChange;

  if (precision === "unknown") {
    const rashiListEn = alternateRashis.map((r) => formatRashi(r, "en")).join(" / ");
    const rashiListTa = alternateRashis.map((r) => formatRashi(r, "ta")).join(" / ");
    const starListEn = alternateNakshatras
      .map((n) => formatNakshatra(n, "en"))
      .join(" / ");
    const starListTa = alternateNakshatras
      .map((n) => formatNakshatra(n, "ta"))
      .join(" / ");

    return {
      uncertain,
      rashiMayChange,
      nakshatraMayChange,
      padaMayChange,
      alternateRashis,
      alternateNakshatras,
      alternateStarPadas,
      scanWindowLabelEn: "Full day 00:00–23:59 (noon 12:00 PM reference)",
      scanWindowLabelTa: "முழு நாள் 00:00–23:59 (மதியம் 12:00 PM அடிப்படை)",
      messageEn: uncertain
        ? `Birth time is unknown — scanned full day (00:00–23:59). Possible ${
            rashiMayChange ? `Rasi: ${rashiListEn}; ` : ""
          }Nakshatra: ${starListEn} (${alternateStarPadas.length} pada${
            alternateStarPadas.length > 1 ? "s" : ""
          }). Noon (12:00 PM) is used as provisional reference; confirm exact time for final matching.`
        : "Birth time is unknown — Moon Rasi and Nakshatra remain the same across the full day (00:00–23:59); noon (12:00 PM) is used as reference.",
      messageTa: uncertain
        ? `பிறப்பு நேரம் தெரியாது — அன்றைய நாள் முழுவதும் (00:00–23:59) சரிபார்க்கப்பட்டது. வாய்ப்புள்ள ${
            rashiMayChange ? `ராசி: ${rashiListTa}; ` : ""
          }நட்சத்திரம்: ${starListTa} (${alternateStarPadas.length} பாதம்). மதியம் 12:00 PM தற்காலிக அடிப்படையாகப் பயன்படுத்தப்பட்டுள்ளது; இறுதிப் பொருத்தத்திற்கு துல்லியமான நேரத்தை உறுதி செய்யவும்.`
        : "பிறப்பு நேரம் தெரியாது — அன்றைய நாள் முழுவதும் (00:00–23:59) ஒரே ராசி மற்றும் நட்சத்திரமே உள்ளது; மதியம் 12:00 PM அடிப்படையாகப் பயன்படுத்தப்பட்டுள்ளது.",
    };
  }

  return {
    uncertain,
    rashiMayChange,
    nakshatraMayChange,
    padaMayChange,
    alternateRashis,
    alternateNakshatras,
    alternateStarPadas,
    scanWindowLabelEn: "Within ±1 hour",
    scanWindowLabelTa: "±1 மணி நேரத்திற்குள்",
    messageEn: uncertain
      ? `Birth time is marked approximate: ${[
          rashiMayChange ? "Moon Rasi" : null,
          nakshatraMayChange ? "Nakshatra" : null,
          padaMayChange && !nakshatraMayChange ? "Pada" : null,
        ]
          .filter(Boolean)
          .join(" / ")} can change within ±1 hour. Verify exact time before final matching.`
      : null,
    messageTa: uncertain
      ? `பிறப்பு நேரம் தோராயம் எனக் குறிக்கப்பட்டுள்ளது: ±1 மணி நேரத்திற்குள் ${[
          rashiMayChange ? "சந்திர ராசி" : null,
          nakshatraMayChange ? "நட்சத்திரம்" : null,
          padaMayChange && !nakshatraMayChange ? "பாதம்" : null,
        ]
          .filter(Boolean)
          .join(" / ")} மாற வாய்ப்புள்ளது.`
      : null,
  };
}
