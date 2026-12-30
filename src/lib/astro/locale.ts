export type AstroLocale = "en" | "ta";

export const SUPPORTED_ASTRO_LOCALES: readonly AstroLocale[] = ["en", "ta"];

export function normalizeAstroLocale(value: unknown): AstroLocale {
  return value === "ta" ? "ta" : "en";
}
