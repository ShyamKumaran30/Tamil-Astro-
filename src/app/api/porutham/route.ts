import { NextResponse } from "next/server";
import { z } from "zod";
import { resolveBirthInput } from "@/lib/astro/normalizeInput";
import { fetchProkeralaPorutham } from "@/lib/astro/prokeralaPorutham";
import { shiftBirthDateTime } from "@/lib/astro/timeFormat";
import { computeVedicChart } from "@/lib/astro/vedicEngine";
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

function checkMoonUncertainty(
  baseChart: ReturnType<typeof computeVedicChart>,
  person: z.infer<typeof personSchema>,
  coords: { latitude: number; longitude: number; timezone: string },
  locale: "en" | "ta"
): Promise<UncertaintyInfo> {
  return (async () => {
    if (person.precision === "exact") {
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

    const offsets =
      person.precision === "unknown"
        ? [-360, -180, -60, 60, 180, 360]
        : [-60, -30, 30, 60];

    const rashiSet = new Set<RashiKey>([baseChart.core.rashi.name]);
    const nakSet = new Set<string>([baseChart.core.nakshatra.name]);
    const padaSet = new Set<string>([
      `${baseChart.core.nakshatra.name}-${baseChart.core.nakshatra.pada}`,
    ]);

    for (const delta of offsets) {
      const shifted = shiftBirthDateTime(person.date, person.time, delta);
      const resolved = await resolveBirthInput(
        {
          name: "check",
          gender: "other",
          date: shifted.date,
          time: shifted.time,
          place: person.place,
          country: person.country,
          precision: person.precision,
          ayanamsa: "lahiri",
          nodeType: "mean",
          locale,
          coordinates: coords,
        },
        ENGINE_VERSION
      );
      const c = computeVedicChart(resolved, locale, ENGINE_VERSION);
      rashiSet.add(c.core.rashi.name);
      nakSet.add(c.core.nakshatra.name);
      padaSet.add(`${c.core.nakshatra.name}-${c.core.nakshatra.pada}`);
    }

    const rashiMayChange = rashiSet.size > 1;
    const nakshatraMayChange = nakSet.size > 1;
    const padaMayChange = padaSet.size > 1;
    const uncertain = rashiMayChange || nakshatraMayChange || padaMayChange;

    const windowLabelEn =
      person.precision === "unknown" ? "within ±6 hours" : "within ±1 hour";
    const windowLabelTa =
      person.precision === "unknown" ? "±6 மணி நேரத்திற்குள்" : "±1 மணி நேரத்திற்குள்";

    return {
      uncertain,
      rashiMayChange,
      nakshatraMayChange,
      padaMayChange,
      alternateRashis: Array.from(rashiSet),
      alternateNakshatras: Array.from(nakSet),
      messageEn: uncertain
        ? `Birth time is marked ${person.precision}: ${[
            rashiMayChange ? "Moon Rasi" : null,
            nakshatraMayChange ? "Nakshatra" : null,
            padaMayChange && !nakshatraMayChange ? "Pada" : null,
          ]
            .filter(Boolean)
            .join(" / ")} can change ${windowLabelEn}. Verify exact time before final matching.`
        : null,
      messageTa: uncertain
        ? `பிறப்பு நேரம் ${person.precision === "unknown" ? "தெரியாது" : "தோராயம்"} எனக் குறிக்கப்பட்டுள்ளது: ${windowLabelTa} ${[
            rashiMayChange ? "சந்திர ராசி" : null,
            nakshatraMayChange ? "நட்சத்திரம்" : null,
            padaMayChange && !nakshatraMayChange ? "பாதம்" : null,
          ]
            .filter(Boolean)
            .join(" / ")} மாற வாய்ப்புள்ளது.`
        : null,
    };
  })();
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

    const brideChart = computeVedicChart(brideResolved, locale, ENGINE_VERSION);
    const groomChart = computeVedicChart(groomResolved, locale, ENGINE_VERSION);

    const [brideUncertainty, groomUncertainty] = await Promise.all([
      checkMoonUncertainty(
        brideChart,
        bride,
        {
          latitude: brideResolved.latitude,
          longitude: brideResolved.longitude,
          timezone: brideResolved.timezone,
        },
        locale
      ),
      checkMoonUncertainty(
        groomChart,
        groom,
        {
          latitude: groomResolved.latitude,
          longitude: groomResolved.longitude,
          timezone: groomResolved.timezone,
        },
        locale
      ),
    ]);

    const calculatedProfiles = {
      bride: {
        rashi: brideChart.core.rashi.name,
        nakshatra: brideChart.core.nakshatra.name,
        pada: brideChart.core.nakshatra.pada,
        degreeInSign: brideChart.core.rashi.degreeInSign,
        timezone: brideResolved.timezone,
        precision: bride.precision,
        uncertainty: brideUncertainty,
      },
      groom: {
        rashi: groomChart.core.rashi.name,
        nakshatra: groomChart.core.nakshatra.name,
        pada: groomChart.core.nakshatra.pada,
        degreeInSign: groomChart.core.rashi.degreeInSign,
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

    // 2. Call Prokerala Thirumana Porutham API strictly from server (NEVER invent scores!)
    try {
      const porutham = await fetchProkeralaPorutham({
        bride: {
          rashi: brideChart.core.rashi.name,
          nakshatra: brideChart.core.nakshatra.name,
          pada: brideChart.core.nakshatra.pada,
          birthUtcIso: brideResolved.birthUtcIso,
          latitude: brideResolved.latitude,
          longitude: brideResolved.longitude,
          timezone: brideResolved.timezone,
        },
        groom: {
          rashi: groomChart.core.rashi.name,
          nakshatra: groomChart.core.nakshatra.name,
          pada: groomChart.core.nakshatra.pada,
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
      const rawMsg = apiErr instanceof Error ? apiErr.message : "Prokerala API failed";
      const missingCreds = rawMsg === "PROKERALA_CREDENTIALS_MISSING";
      return NextResponse.json(
        {
          ...calculatedProfiles,
          porutham: null,
          errorCode: missingCreds ? "PROKERALA_NOT_CONFIGURED" : "PROKERALA_API_ERROR",
          error: missingCreds
            ? locale === "ta"
              ? "Prokerala Porutham API விசைகள் (PROKERALA_CLIENT_ID / PROKERALA_CLIENT_SECRET) சர்வரில் இன்னும் அமைக்கப்படவில்லை. ராசி & நட்சத்திரக் கணிப்பு மட்டும் கீழே காட்டப்பட்டுள்ளது."
              : "Prokerala Porutham API secrets (PROKERALA_CLIENT_ID / PROKERALA_CLIENT_SECRET) are not configured on the server yet. Calculated Moon Rasi, Nakshatra & Pada are shown below — no Porutham score was invented."
            : locale === "ta"
              ? `Prokerala API இணைப்புப் பிழை: ${rawMsg}. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.`
              : `Prokerala Porutham API error: ${rawMsg}. Please try again shortly — no result was fabricated.`,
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
