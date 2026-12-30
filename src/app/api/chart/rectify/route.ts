import { NextResponse } from "next/server";
import { resolveBirthInput } from "@/lib/astro/normalizeInput";
import { createAstroProvider } from "@/lib/astro/providerAdapter";
import { format12HourTime, shiftBirthDateTime } from "@/lib/astro/timeFormat";
import { chartPreviewRequestSchema } from "@/lib/validation/chartPreview";

const ENGINE_VERSION = "jpl-lahiri-v6";
const OFFSETS = [-30, -15, 0, 15, 30] as const;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = chartPreviewRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid rectification request", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const base = parsed.data;
    const provider = createAstroProvider(ENGINE_VERSION);

    const baseResolved = await resolveBirthInput(base, ENGINE_VERSION);
    const sharedCoords = {
      latitude: baseResolved.latitude,
      longitude: baseResolved.longitude,
      timezone: baseResolved.timezone,
    };

    const variants = await Promise.all(
      OFFSETS.map(async (offsetMinutes) => {
        const shifted = shiftBirthDateTime(base.date, base.time, offsetMinutes);
        const resolved = await resolveBirthInput(
          {
            ...base,
            date: shifted.date,
            time: shifted.time,
            coordinates: sharedCoords,
          },
          ENGINE_VERSION
        );
        const chart = await provider.fetchChart(resolved, base.locale);

        return {
          offsetMinutes,
          date: shifted.date,
          time24: shifted.time,
          time12: format12HourTime(shifted.time),
          chartHash: resolved.chartHash,
          rashi: chart.core.rashi.name,
          nakshatra: chart.core.nakshatra.name,
          pada: chart.core.nakshatra.pada,
          lagna: chart.core.lagna.rashi,
          lagnaDegree: chart.core.lagna.degreeInSign,
          d9Lagna: chart.core.lagna.navamshaRashi,
          chart,
        };
      })
    );

    return NextResponse.json({ variants });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to compute time variations";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
