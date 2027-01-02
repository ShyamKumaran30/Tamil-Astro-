import { NextResponse } from "next/server";
import { z } from "zod";
import { resolveBirthInput } from "@/lib/astro/normalizeInput";
import { fetchProkeralaPorutham } from "@/lib/astro/prokeralaPorutham";
import { computeMoonStarQuick } from "@/lib/astro/vedicEngine";
import { checkMoonUncertainty } from "@/lib/astro/poruthamUncertainty";

export const dynamic = "force-dynamic";

const ENGINE_VERSION = "jpl-lahiri-v6";

const personSchema = z
  .object({
    name: z.string().trim().min(1, "Name required").max(80),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
    time: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM")
      .optional(),
    place: z.string().trim().min(2, "Place required").max(120),
    country: z.string().trim().min(2, "Country required").max(100),
    precision: z.enum(["exact", "approximate", "unknown"]).default("exact"),
    coordinates: z
      .object({
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
        timezone: z.string().min(1),
      })
      .optional(),
  })
  .superRefine((val, ctx) => {
    if (val.precision !== "unknown" && !val.time) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Birth time is required unless Time Accuracy is set to Unknown.",
        path: ["time"],
      });
    }
  });

const poruthamRequestSchema = z.object({
  bride: personSchema,
  groom: personSchema,
  locale: z.enum(["en", "ta"]).default("en"),
  consent: z.boolean().refine((v) => v === true, {
    message: "Consent is required before checking marriage compatibility.",
  }),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = poruthamRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid Porutham input", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { bride, groom, locale } = parsed.data;

  try {
    const brideTime = bride.precision === "unknown" ? "12:00" : bride.time ?? "12:00";
    const groomTime = groom.precision === "unknown" ? "12:00" : groom.time ?? "12:00";

    // 1. Compute both charts deterministically with verified Thirukanitha (Lahiri, Mean Node)
    const [brideResolved, groomResolved] = await Promise.all([
      resolveBirthInput(
        {
          name: bride.name,
          gender: "female",
          date: bride.date,
          time: brideTime,
          place: bride.place,
          country: bride.country,
          precision: bride.precision,
          ayanamsa: "lahiri",
          nodeType: "mean",
          locale,
          coordinates: bride.coordinates,
        },
        ENGINE_VERSION
      ),
      resolveBirthInput(
        {
          name: groom.name,
          gender: "male",
          date: groom.date,
          time: groomTime,
          place: groom.place,
          country: groom.country,
          precision: groom.precision,
          ayanamsa: "lahiri",
          nodeType: "mean",
          locale,
          coordinates: groom.coordinates,
        },
        ENGINE_VERSION
      ),
    ]);

    const brideMoon = computeMoonStarQuick(brideResolved.birthUtcIso, "lahiri");
    const groomMoon = computeMoonStarQuick(groomResolved.birthUtcIso, "lahiri");

    const brideUncertainty = checkMoonUncertainty({
      baseMoon: brideMoon,
      birthDate: bride.date,
      birthUtcIso: brideResolved.birthUtcIso,
      timezone: brideResolved.timezone,
      precision: bride.precision,
    });
    const groomUncertainty = checkMoonUncertainty({
      baseMoon: groomMoon,
      birthDate: groom.date,
      birthUtcIso: groomResolved.birthUtcIso,
      timezone: groomResolved.timezone,
      precision: groom.precision,
    });

    const calculatedProfiles = {
      bride: {
        rashi: brideMoon.rashi,
        nakshatra: brideMoon.nakshatra,
        pada: brideMoon.pada,
        degreeInSign: brideMoon.degreeInSign,
        timezone: brideResolved.timezone,
        precision: bride.precision,
        uncertainty: brideUncertainty,
      },
      groom: {
        rashi: groomMoon.rashi,
        nakshatra: groomMoon.nakshatra,
        pada: groomMoon.pada,
        degreeInSign: groomMoon.degreeInSign,
        timezone: groomResolved.timezone,
        precision: groom.precision,
        uncertainty: groomUncertainty,
      },
      engine: {
        version: ENGINE_VERSION,
        ayanamsa: "lahiri",
        tradition: "Thirukanitha",
        nodeType: "mean",
      },
    };

    // 2. Call matching service strictly from server (NEVER invent scores!)
    try {
      const porutham = await fetchProkeralaPorutham({
        bride: {
          rashi: brideMoon.rashi,
          nakshatra: brideMoon.nakshatra,
          pada: brideMoon.pada,
          birthUtcIso: brideResolved.birthUtcIso,
          latitude: brideResolved.latitude,
          longitude: brideResolved.longitude,
          timezone: brideResolved.timezone,
        },
        groom: {
          rashi: groomMoon.rashi,
          nakshatra: groomMoon.nakshatra,
          pada: groomMoon.pada,
          birthUtcIso: groomResolved.birthUtcIso,
          latitude: groomResolved.latitude,
          longitude: groomResolved.longitude,
          timezone: groomResolved.timezone,
        },
        locale,
        ayanamsa: 1, // Lahiri
      });

      return NextResponse.json({
        ...calculatedProfiles,
        porutham,
      });
    } catch (apiErr) {
      const rawMsg =
        apiErr instanceof Error ? apiErr.message : "Matching service failed";
      const missingCreds = rawMsg === "MATCHING_CREDENTIALS_MISSING";
      return NextResponse.json(
        {
          ...calculatedProfiles,
          porutham: null,
          errorCode: missingCreds
            ? "SERVICE_NOT_CONFIGURED"
            : "MATCHING_SERVICE_ERROR",
          error: missingCreds
            ? locale === "ta"
              ? "திருமணப் பொருத்த சேவை தற்காலிகமாக அமைக்கப்படவில்லை. ராசி & நட்சத்திரக் கணிப்பு மட்டும் கீழே காட்டப்பட்டுள்ளது."
              : "The 10-Porutham matching service is not configured on the server yet. Calculated Moon Rasi, Nakshatra & Pada are shown below — no score was invented."
            : locale === "ta"
              ? "திருமணப் பொருத்த சேவையில் தற்காலிக இணைப்புப் பிழை. தயவுசெய்து சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்."
              : "Temporary error connecting to the matching service. Please try again shortly — no result was fabricated.",
        },
        { status: missingCreds ? 503 : 502 }
      );
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to calculate birth star profiles.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
