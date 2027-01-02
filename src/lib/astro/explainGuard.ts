import { RASHI_ORDER, type RashiKey } from "@/lib/astro/i18n";
import { NAKSHATRA_NAMES_EN } from "@/lib/astro/panchangam";
import type {
  ExplainPersonInput,
  ExplainPoruthamInput,
} from "@/lib/astro/poruthamDeepAnalysis";

export const CANONICAL_PORUTHAM_NAMES_SET = new Set([
  "Dinam",
  "Ganam",
  "Mahendram",
  "Sthree Deergham",
  "Yoni",
  "Rasi",
  "Rasiyathipathi",
  "Vasyam",
  "Rajju",
  "Vedhai",
]);

const RASHI_SET = new Set<string>(RASHI_ORDER);
const NAK_SET = new Set<string>(NAKSHATRA_NAMES_EN);

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
const rateBuckets = new Map<string, number[]>();

export function checkExplainRateLimit(
  visitorKey: string,
  now = Date.now()
): boolean {
  const prev = (rateBuckets.get(visitorKey) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  if (prev.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(visitorKey, prev);
    return false;
  }
  prev.push(now);
  rateBuckets.set(visitorKey, prev);
  return true;
}

export function sanitizeExplainResults(rawResults: unknown): ExplainPoruthamInput[] {
  if (!Array.isArray(rawResults)) return [];
  return rawResults
    .filter(
      (r): r is ExplainPoruthamInput =>
        Boolean(r) &&
        typeof r === "object" &&
        CANONICAL_PORUTHAM_NAMES_SET.has(
          String((r as Record<string, unknown>).name)
        ) &&
        typeof (r as Record<string, unknown>).match === "boolean"
    )
    .slice(0, 10)
    .map((r) => ({
      name: r.name,
      match: r.match,
    }));
}

/**
 * Strictly sanitizes optional star/Rasi context for explanations.
 * NEVER keeps names, birth dates, birth times, places, or coordinates.
 */
export function sanitizeExplainPerson(raw: unknown): ExplainPersonInput | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const o = raw as Record<string, unknown>;
  const rashi = typeof o.rashi === "string" ? o.rashi.trim() : "";
  const nakshatra = typeof o.nakshatra === "string" ? o.nakshatra.trim() : "";
  const pada = Number(o.pada);
  if (!RASHI_SET.has(rashi) || !NAK_SET.has(nakshatra)) return undefined;
  if (![1, 2, 3, 4].includes(pada)) return undefined;
  return {
    rashi: rashi as RashiKey,
    nakshatra,
    pada: pada as 1 | 2 | 3 | 4,
    uncertain: Boolean(o.uncertain),
  };
}
