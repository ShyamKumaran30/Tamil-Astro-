import tzLookup from "tz-lookup";

export interface ResolvedBirthPlace {
  country: string;
  place: string;
  displayName: string;
  lat: number;
  lon: number;
  timezone: string;
}

const KNOWN_PLACE_CACHE: Array<{
  keys: string[];
  country: string;
  place: string;
  lat: number;
  lon: number;
  timezone: string;
}> = [
  {
    keys: ["coimbatore", "kovai"],
    country: "India",
    place: "Coimbatore, Tamil Nadu",
    lat: 11.0168,
    lon: 76.9558,
    timezone: "Asia/Kolkata",
  },
  {
    keys: ["chennai", "madras"],
    country: "India",
    place: "Chennai, Tamil Nadu",
    lat: 13.0827,
    lon: 80.2707,
    timezone: "Asia/Kolkata",
  },
  {
    keys: ["madurai"],
    country: "India",
    place: "Madurai, Tamil Nadu",
    lat: 9.9252,
    lon: 78.1198,
    timezone: "Asia/Kolkata",
  },
  {
    keys: ["tiruchirappalli", "trichy"],
    country: "India",
    place: "Tiruchirappalli, Tamil Nadu",
    lat: 10.7905,
    lon: 78.7047,
    timezone: "Asia/Kolkata",
  },
  {
    keys: ["salem"],
    country: "India",
    place: "Salem, Tamil Nadu",
    lat: 11.6643,
    lon: 78.146,
    timezone: "Asia/Kolkata",
  },
  {
    keys: ["bengaluru", "bangalore"],
    country: "India",
    place: "Bengaluru, Karnataka",
    lat: 12.9716,
    lon: 77.5946,
    timezone: "Asia/Kolkata",
  },
  {
    keys: ["singapore"],
    country: "Singapore",
    place: "Singapore",
    lat: 1.3521,
    lon: 103.8198,
    timezone: "Asia/Singapore",
  },
  {
    keys: ["kuala lumpur"],
    country: "Malaysia",
    place: "Kuala Lumpur",
    lat: 3.139,
    lon: 101.6869,
    timezone: "Asia/Kuala_Lumpur",
  },
  {
    keys: ["london"],
    country: "United Kingdom",
    place: "London",
    lat: 51.5072,
    lon: -0.1276,
    timezone: "Europe/London",
  },
  {
    keys: ["new york"],
    country: "United States",
    place: "New York",
    lat: 40.7128,
    lon: -74.006,
    timezone: "America/New_York",
  },
];

export async function resolveBirthPlace(params: {
  country: string;
  place: string;
}): Promise<ResolvedBirthPlace> {
  const country = params.country.trim();
  const place = params.place.trim();
  const queryText = `${place}, ${country}`;

  // 1. Try OpenStreetMap Nominatim for any global country + place
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        queryText
      )}&format=jsonv2&limit=1&addressdetails=1`,
      {
        headers: {
          "User-Agent": "VedicKundaliConsole/1.0 (server-geocoder)",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      }
    );

    if (res.ok) {
      const rows = (await res.json()) as Array<{
        lat: string;
        lon: string;
        display_name: string;
        address?: { country?: string };
      }>;
      const top = rows[0];
      if (top) {
        const lat = Number(top.lat);
        const lon = Number(top.lon);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          const timezone = tzLookup(lat, lon);
          return {
            country: top.address?.country?.trim() || country,
            place,
            displayName: top.display_name,
            lat: Number(lat.toFixed(4)),
            lon: Number(lon.toFixed(4)),
            timezone,
          };
        }
      }
    }
  } catch {
    // Try Open-Meteo geocoder next
  }

  // 2. Secondary Open-Meteo lookup
  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        place
      )}&count=5&language=en&format=json`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (res.ok) {
      const data = (await res.json()) as {
        results?: Array<{
          name: string;
          country?: string;
          latitude: number;
          longitude: number;
          timezone?: string;
        }>;
      };
      const match =
        data.results?.find((r) =>
          (r.country ?? "").toLowerCase().includes(country.toLowerCase())
        ) ?? data.results?.[0];
      if (match) {
        const lat = Number(match.latitude);
        const lon = Number(match.longitude);
        const timezone = match.timezone || tzLookup(lat, lon);
        return {
          country: match.country || country,
          place,
          displayName: `${match.name}, ${match.country || country}`,
          lat: Number(lat.toFixed(4)),
          lon: Number(lon.toFixed(4)),
          timezone,
        };
      }
    }
  } catch {
    // Fallback to known offline lookup
  }

  // 3. Offline curated fallback
  const lowerPlace = place.toLowerCase();
  const known = KNOWN_PLACE_CACHE.find((item) =>
    item.keys.some((k) => lowerPlace.includes(k))
  );
  if (known) {
    return {
      country: known.country,
      place: known.place,
      displayName: `${known.place}, ${known.country}`,
      lat: known.lat,
      lon: known.lon,
      timezone: known.timezone,
    };
  }

  throw new Error(`Could not resolve coordinates for "${place}, ${country}".`);
}
