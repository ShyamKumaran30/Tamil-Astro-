import { NextResponse } from "next/server";
import { z } from "zod";
import tzLookup from "tz-lookup";
import { resolveBirthPlace } from "@/lib/astro/resolveBirthPlace";

export interface GeoPlaceOption {
  id: string;
  label: string;
  place: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

const CURATED_PLACES: GeoPlaceOption[] = [
  { id: "coimbatore", label: "Coimbatore, Tamil Nadu, India", place: "Coimbatore, Tamil Nadu", country: "India", latitude: 11.0168, longitude: 76.9558, timezone: "Asia/Kolkata" },
  { id: "chennai", label: "Chennai, Tamil Nadu, India", place: "Chennai, Tamil Nadu", country: "India", latitude: 13.0827, longitude: 80.2707, timezone: "Asia/Kolkata" },
  { id: "madurai", label: "Madurai, Tamil Nadu, India", place: "Madurai, Tamil Nadu", country: "India", latitude: 9.9252, longitude: 78.1198, timezone: "Asia/Kolkata" },
  { id: "trichy", label: "Tiruchirappalli, Tamil Nadu, India", place: "Tiruchirappalli, Tamil Nadu", country: "India", latitude: 10.7905, longitude: 78.7047, timezone: "Asia/Kolkata" },
  { id: "salem", label: "Salem, Tamil Nadu, India", place: "Salem, Tamil Nadu", country: "India", latitude: 11.6643, longitude: 78.146, timezone: "Asia/Kolkata" },
  { id: "erode", label: "Erode, Tamil Nadu, India", place: "Erode, Tamil Nadu", country: "India", latitude: 11.341, longitude: 77.7172, timezone: "Asia/Kolkata" },
  { id: "thanjavur", label: "Thanjavur, Tamil Nadu, India", place: "Thanjavur, Tamil Nadu", country: "India", latitude: 10.787, longitude: 79.1378, timezone: "Asia/Kolkata" },
  { id: "tirunelveli", label: "Tirunelveli, Tamil Nadu, India", place: "Tirunelveli, Tamil Nadu", country: "India", latitude: 8.7139, longitude: 77.7567, timezone: "Asia/Kolkata" },
  { id: "vellore", label: "Vellore, Tamil Nadu, India", place: "Vellore, Tamil Nadu", country: "India", latitude: 12.9165, longitude: 79.1325, timezone: "Asia/Kolkata" },
  { id: "bengaluru", label: "Bengaluru, Karnataka, India", place: "Bengaluru, Karnataka", country: "India", latitude: 12.9716, longitude: 77.5946, timezone: "Asia/Kolkata" },
  { id: "mumbai", label: "Mumbai, Maharashtra, India", place: "Mumbai, Maharashtra", country: "India", latitude: 19.076, longitude: 72.8777, timezone: "Asia/Kolkata" },
  { id: "delhi", label: "New Delhi, Delhi, India", place: "New Delhi, Delhi", country: "India", latitude: 28.6139, longitude: 77.209, timezone: "Asia/Kolkata" },
  { id: "singapore", label: "Singapore, Singapore", place: "Singapore", country: "Singapore", latitude: 1.3521, longitude: 103.8198, timezone: "Asia/Singapore" },
  { id: "kualalumpur", label: "Kuala Lumpur, Malaysia", place: "Kuala Lumpur", country: "Malaysia", latitude: 3.139, longitude: 101.6869, timezone: "Asia/Kuala_Lumpur" },
  { id: "london", label: "London, United Kingdom", place: "London", country: "United Kingdom", latitude: 51.5072, longitude: -0.1276, timezone: "Europe/London" },
  { id: "newyork", label: "New York, United States", place: "New York", country: "United States", latitude: 40.7128, longitude: -74.006, timezone: "America/New_York" },
];

const geocodePostSchema = z.object({
  country: z.string().trim().min(2).max(100),
  place: z.string().trim().min(2).max(120),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = geocodePostSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid country and place." },
      { status: 400 }
    );
  }

  try {
    const resolved = await resolveBirthPlace({
      country: parsed.data.country,
      place: parsed.data.place,
    });
    return NextResponse.json(resolved);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to resolve location";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();

  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const localMatches = CURATED_PLACES.filter((item) =>
    item.label.toLowerCase().includes(q.toLowerCase())
  );

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      q
    )}&count=6&language=en&format=json`;
    const res = await fetch(url, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(3500),
    });
    if (res.ok) {
      const data = await res.json();
      const remote: GeoPlaceOption[] = (data.results ?? []).map(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (item: any) => {
          const lat = Number(item.latitude);
          const lon = Number(item.longitude);
          return {
            id: String(item.id),
            label: [item.name, item.admin1, item.country].filter(Boolean).join(", "),
            place: [item.name, item.admin1].filter(Boolean).join(", "),
            country: String(item.country ?? ""),
            latitude: lat,
            longitude: lon,
            timezone: item.timezone || tzLookup(lat, lon),
          };
        }
      );

      const seen = new Set(localMatches.map((m) => m.label.toLowerCase()));
      const merged = [
        ...localMatches,
        ...remote.filter((r) => !seen.has(r.label.toLowerCase())),
      ].slice(0, 8);
      return NextResponse.json({ results: merged });
    }
  } catch {
    // Fallback to curated matches
  }

  return NextResponse.json({ results: localMatches });
}
