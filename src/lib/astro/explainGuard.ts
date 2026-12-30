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

export function sanitizeExplainResults(rawResults: unknown): Array<{
  name: string;
  match: boolean;
}> {
  if (!Array.isArray(rawResults)) return [];
  return rawResults
    .filter(
      (r): r is { name: string; match: boolean } =>
        Boolean(r) &&
        typeof r === "object" &&
        CANONICAL_PORUTHAM_NAMES_SET.has(
          String((r as Record<string, unknown>).name)
        ) &&
        typeof (r as Record<string, unknown>).match === "boolean"
    )
    .slice(0, 10)
    .map((r) => ({ name: r.name, match: r.match }));
}
