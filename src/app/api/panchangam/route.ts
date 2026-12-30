import { NextResponse } from "next/server";
import { getLocalDateInTimezone } from "@/lib/astro/dateUtils";
import { computeDailyPanchangam } from "@/lib/astro/panchangam";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const lat = Number(searchParams.get("lat") ?? "11.0168");
    const lon = Number(searchParams.get("lon") ?? "76.9558");
    const tz = (searchParams.get("tz") ?? "Asia/Kolkata").trim() || "Asia/Kolkata";
    const place = (searchParams.get("place") ?? "Coimbatore, Tamil Nadu").trim();
    const rawDate = (searchParams.get("date") ?? "").trim();

    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      return NextResponse.json({ error: "Invalid latitude" }, { status: 400 });
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      return NextResponse.json({ error: "Invalid longitude" }, { status: 400 });
    }

    const targetDateLocal = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
      ? rawDate
      : getLocalDateInTimezone(tz);

    const panchangam = computeDailyPanchangam({
      targetDateLocal,
      latitude: lat,
      longitude: lon,
      timezone: tz,
      ayanamsaType: "lahiri",
      place,
    });

    return NextResponse.json({ panchangam });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to compute panchangam";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
