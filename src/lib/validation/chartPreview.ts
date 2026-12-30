import { z } from "zod";

export const chartPreviewRequestSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(80),
  gender: z.enum(["male", "female", "other"]).default("male"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour HH:MM format"),
  country: z.string().trim().min(2, "Enter a country").max(100),
  place: z.string().trim().min(2, "Enter a birth city or place").max(120),
  precision: z.enum(["exact", "approximate", "unknown"]).default("exact"),
  ayanamsa: z.enum(["lahiri", "raman", "kp"]).default("lahiri"),
  nodeType: z.enum(["true", "mean"]).default("mean"),
  locale: z.enum(["en", "ta"]).default("en"),
  targetDateLocal: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  coordinates: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      timezone: z.string().min(1),
    })
    .optional(),
});

export type ChartPreviewRequest = z.infer<typeof chartPreviewRequestSchema>;
