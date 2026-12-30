import crypto from "node:crypto";
import { z } from "zod";

export function getLocalDateInTimezone(timeZone: string, now = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

export function normalizeCityBucket(country: string, place: string): string {
  return `${country}|${place}`
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0b80-\u0bff|]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const dailyReadingRequestSchema = z.object({
  chartHash: z.string().trim().min(16).max(128),
  readingDateLocal: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
  country: z.string().trim().min(2).max(100),
  place: z.string().trim().min(2).max(120),
  timezone: z.string().trim().min(2).max(80).default("UTC"),
  locale: z.enum(["en", "ta"]).default("en"),
  forceRefresh: z.boolean().default(false),
});

export type DailyReadingRequest = z.infer<typeof dailyReadingRequestSchema>;

export function buildReadingHash(params: {
  chartHash: string;
  readingDateLocal: string;
  country: string;
  place: string;
  locale: "en" | "ta";
  promptVersion: string;
}): string {
  const cityBucket = normalizeCityBucket(params.country, params.place);
  const canonical = [
    params.chartHash,
    params.readingDateLocal,
    cityBucket,
    params.locale,
    params.promptVersion,
  ].join("|");

  return crypto.createHash("sha256").update(canonical).digest("hex");
}
