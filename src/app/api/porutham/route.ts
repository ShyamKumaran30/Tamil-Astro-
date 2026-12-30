import { NextResponse } from "next/server";
import { z } from "zod";
import { resolveBirthInput } from "@/lib/astro/normalizeInput";
import { fetchProkeralaPorutham } from "@/lib/astro/prokeralaPorutham";
import { computeMoonStarQuick } from "@/lib/astro/vedicEngine";
import type { RashiKey } from "@/lib/astro/i18n";

export const dynamic = "force-dynamic";

const ENGINE_VERSION = "jpl-lahiri-v6";

const personSchema = z.object({
  name: z.string().trim().min(1, "Name required").max(80),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM"),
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
});

const poruthamRequestSchema = z.object({
  bride: personSchema,
  groom: personSchema,
  locale: z.enum(["en", "ta"]).default("en"),
  consent: z.boolean().refine((v) => v === true, {
    message: "Consent is required before checking marriage compatibility.",
  }),
});

export interface UncertaintyInfo {
  uncertain: boolean;
  rashiMayChange: boolean;
  nakshatraMayChange: boolean;
  padaMayChange: boolean;
  alternateRashis: RashiKey[];
  alternateNakshatras: string[];
  messageEn: string | null;
  messageTa: string | null;
}

function checkMoonUncertaintyQuick(
  baseMoon: ReturnType<typeof computeMoonStarQuick>,
  birthUtcIso: string,
  precision: "exact" | "approximate" | "unknown"
): UncertaintyInfo {
  if (precision === "exact") {
    return {
      uncertain: false,
      rashiMayChange: false,
      nakshatraMayChange: false,
      padaMayChange: false,
      alternateRashis: [],
      alternateNakshatras: [],
      messageEn: null,
      messageTa: null,
    };
  }

  const baseMs = new Date(birthUtcIso).getTime();
  const offsetsMin =
    precision === "unknown"
      ? [-360, -180, -60, 60, 180, 360]
      : [-60, -30, 30, 60];

  const rashiSet = new Set<RashiKey>([baseMoon.rashi]);
  const nakSet = new Set<string>([baseMoon.nakshatra]);
  const padaSet = new Set<string>([`${baseMoon.nakshatra}-${baseMoon.pada}`]);

  for (const deltaMin of offsetsMin) {
    const shiftedIso = new Date(baseMs + deltaMin * 60_000).toISOString();
    const m = computeMoonStarQuick(shiftedIso, "lahiri");
    rashiSet.add(m.rashi);
    nakSet.add(m.nakshatra);
    padaSet.add(`${m.nakshatra}-${m.pada}`);
  }

  const rashiMayChange = rashiSet.size > 1;
  const nakshatraMayChange = nakSet.size > 1;
  const padaMayChange = padaSet.size > 1;
  const uncertain = rashiMayChange || nakshatraMayChange || padaMayChange;

  const windowLabelEn =
    precision === "unknown" ? "within ±6 hours" : "within ±1 hour";
  const windowLabelTa =
    precision === "unknown" ? "±6 மணி நேரத்திற்குள்" : "±1 மணி நேரத்திற்குள்";

  return {
    uncertain,
    rashiMayChange,
    nakshatraMayChange,
    padaMayChange,
    alternateRashis: Array.from(rashiSet),
    alternateNakshatras: Array.from(nakSet),
    messageEn: uncertain
      ? `Birth time is marked ${precision}: ${[
          rashiMayChange ? "Moon Rasi" : null,
          nakshatraMayChange ? "Nakshatra" : null,
          padaMayChange && !nakshatraMayChange ? "Pada" : null,
        ]
          .filter(Boolean)
          .join(" / ")} can change ${windowLabelEn}. Verify exact time before final matching.`
      : null,
    messageTa: uncertain
      ? `பிறப்பு நேரம் ${precision === "unknown" ? "தெரியாது" : "தோராயம்"} எனக் குறிக்கப்பட்டுள்ளது: ${windowLabelTa} ${[
          rashiMayChange ? "சந்திர ராசி" : null,
          nakshatraMayChange ? "நட்சத்திரம்" : null,
          padaMayChange && !nakshatraMayChange ? "பாதம்" : null,
        ]
          .filter(Boolean)
          .join(" / ")} மாற வாய்ப்புள்ளது.`
      : null,
  };
}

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
    // 1. Compute both charts deterministically with verified Thirukanitha (Lahiri, Mean Node)
    const [brideResolved, groomResolved] = await Promise.all([
      resolveBirthInput(
        {
          name: bride.name,
          gender: "female",
          date: bride.date,
          time: bride.time,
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
          time: groom.time,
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

    const brideUncertainty = checkMoonUncertaintyQuick(
      brideMoon,
      brideResolved.birthUtcIso,
      bride.precision
    );
    const groomUncertainty = checkMoonUncertaintyQuick(
      groomMoon,
      groomResolved.birthUtcIso,
      groom.precision
    );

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
