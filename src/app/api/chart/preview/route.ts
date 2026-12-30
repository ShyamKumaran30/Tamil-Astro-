import { NextResponse } from "next/server";
import { resolveBirthInput } from "@/lib/astro/normalizeInput";
import { createAstroProvider } from "@/lib/astro/providerAdapter";
import type { ChartPayload } from "@/lib/astro/types";
import { getCachedChartSnapshot, saveChartSnapshot } from "@/lib/db";
import { chartPreviewRequestSchema } from "@/lib/validation/chartPreview";

const ENGINE_VERSION = "jpl-lahiri-v6";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = chartPreviewRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid birth details", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const resolved = await resolveBirthInput(parsed.data, ENGINE_VERSION);

    const cached = await getCachedChartSnapshot(resolved.chartHash, ENGINE_VERSION);
    if (cached?.payload) {
      return NextResponse.json({
        cached: true,
        chartHash: resolved.chartHash,
        chart: cached.payload as ChartPayload,
      });
    }

    const provider = createAstroProvider(ENGINE_VERSION);
    const chart = await provider.fetchChart(resolved, parsed.data.locale);

    await saveChartSnapshot({
      chartHash: resolved.chartHash,
      provider: chart.meta.provider,
      engineVersion: chart.meta.engineVersion,
      ayanamsa: chart.meta.ayanamsa,
      nodeType: chart.meta.nodeType,
      rashi: chart.core.rashi.name,
      nakshatra: chart.core.nakshatra.name,
      pada: chart.core.nakshatra.pada,
      lagna: chart.core.lagna.rashi,
      planets: chart.planets,
      dashas: chart.dashas,
      payload: chart,
    });

    return NextResponse.json({
      cached: false,
      chartHash: resolved.chartHash,
      chart,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to compute chart";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
