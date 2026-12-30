import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildChartHash, localToUtcIso, type ResolvedBirthInput } from "@/lib/astro/normalizeInput";
import { computeDailyPanchangam } from "@/lib/astro/panchangam";
import { RASHI_ORDER, type RashiKey } from "@/lib/astro/i18n";
import { computeVedicChart } from "@/lib/astro/vedicEngine";

const TAMIL_RASHI_TO_KEY: Record<string, RashiKey> = {
  Mesham: "Mesha",
  Rishabam: "Vrishabha",
  Mithunam: "Mithuna",
  Kadagam: "Karka",
  Simmam: "Simha",
  Kanni: "Kanya",
  Thulam: "Tula",
  Viruchigam: "Vrishchika",
  Dhanusu: "Dhanus",
  Magaram: "Makara",
  Kumbam: "Kumbha",
  Meenam: "Meena",
};

function parseRefLongitude(spec: string): { rashi: RashiKey; siderealLon: number } {
  const m = /^(\S+)\s+(\d+)°(\d+)'$/.exec(spec);
  assert.ok(m, `Invalid reference format: ${spec}`);
  const rashi = TAMIL_RASHI_TO_KEY[m[1]];
  assert.ok(rashi, `Unknown rashi token: ${m[1]}`);
  const idx = RASHI_ORDER.indexOf(rashi);
  return { rashi, siderealLon: idx * 30 + Number(m[2]) + Number(m[3]) / 60 };
}

function arcMinDiff(actual: number, expected: number): number {
  let d = actual - expected;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d * 60;
}

function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function makeInput(params: {
  date: string;
  time: string;
  lat: number;
  lon: number;
  tz: string;
  place: string;
  country: string;
  nodeType?: "mean" | "true";
  precision?: "exact" | "approximate" | "unknown";
  targetDateLocal?: string;
}): ResolvedBirthInput {
  const nodeType = params.nodeType ?? "mean";
  const precision = params.precision ?? "exact";
  const targetDateLocal = params.targetDateLocal ?? "2026-12-30";
  const birthUtcIso = localToUtcIso(params.date, params.time, params.tz);
  return {
    name: "Test Subject",
    gender: "male",
    date: params.date,
    time: params.time,
    country: params.country,
    place: params.place,
    birthLocalIso: `${params.date}T${params.time}:00`,
    birthUtcIso,
    latitude: params.lat,
    longitude: params.lon,
    timezone: params.tz,
    ayanamsa: "lahiri",
    nodeType,
    precision,
    targetDateLocal,
    chartHash: buildChartHash({
      birthUtcIso,
      latitude: params.lat,
      longitude: params.lon,
      timezone: params.tz,
      ayanamsa: "lahiri",
      nodeType,
      engineVersion: "jpl-lahiri-v6",
      targetDateLocal,
    }),
  };
}

function dashaBalanceDays(b: { years: number; months: number; days: number }): number {
  return b.years * 365.25 + b.months * 30.4375 + b.days;
}

const REFERENCE_CHARTS = [
  {
    name: "Test A: Coimbatore, 15 Aug 1995, 06:30 IST",
    input: { date: "1995-08-15", time: "06:30", lat: 11.0168, lon: 76.9558, tz: "Asia/Kolkata", place: "Coimbatore", country: "India" },
    expected: {
      lagna: "Simmam 1°27'",
      moon: "Meenam 22°47'",
      nakshatra: "Revati",
      pada: 2,
      dasha: { lord: "mercury", years: 9, months: 2, days: 10 },
      planets: {
        sun: "Kadagam 27°57'",
        mars: "Kanni 21°13'",
        mercury: "Simmam 14°59'",
        jupiter: "Viruchigam 11°57'",
        venus: "Kadagam 26°19'",
        saturn: "Kumbam 29°42'",
        rahu: "Thulam 5°59'",
      },
    },
  },
  {
    name: "Test B: Chennai, 14 Jan 1988, 23:45 IST",
    input: { date: "1988-01-14", time: "23:45", lat: 13.0827, lon: 80.2707, tz: "Asia/Kolkata", place: "Chennai", country: "India" },
    expected: {
      lagna: "Kanni 23°32'",
      moon: "Thulam 29°37'",
      nakshatra: "Vishakha",
      pada: 3,
      dasha: { lord: "jupiter", years: 4, months: 5, days: 11 },
      planets: {
        sun: "Magaram 0°06'",
        mars: "Viruchigam 10°23'",
        mercury: "Magaram 13°45'",
        jupiter: "Meenam 27°37'",
        venus: "Kumbam 5°11'",
        saturn: "Dhanusu 3°19'",
        rahu: "Meenam 2°44'",
      },
    },
  },
  {
    name: "Test C: Madurai, 29 Feb 2004, 12:00 IST",
    input: { date: "2004-02-29", time: "12:00", lat: 9.9252, lon: 78.1198, tz: "Asia/Kolkata", place: "Madurai", country: "India" },
    expected: {
      lagna: "Rishabam 15°48'",
      moon: "Rishabam 28°18'",
      nakshatra: "Mrigashira",
      pada: 2,
      dasha: { lord: "mars", years: 4, months: 4, days: 19 },
      planets: {
        sun: "Kumbam 16°05'",
        mars: "Mesham 22°35'",
        mercury: "Kumbam 12°49'",
        jupiter: "Simmam 20°33'",
        venus: "Meenam 29°56'",
        saturn: "Mithunam 12°25'",
        rahu: "Mesham 20°39'",
      },
    },
  },
];

describe("Task 1 — Swiss Ephemeris Reference Charts (Lahiri, Mean Node, Whole-Sign)", () => {
  for (const tc of REFERENCE_CHARTS) {
    it(tc.name, () => {
      const chart = computeVedicChart(makeInput(tc.input), "en", "jpl-lahiri-v6");

      // Lagna within 0°10'
      const lagnaRef = parseRefLongitude(tc.expected.lagna);
      assert.equal(chart.core.lagna.rashi, lagnaRef.rashi, "Lagna sign mismatch");
      assert.ok(
        Math.abs(arcMinDiff(chart.core.lagna.siderealLongitude, lagnaRef.siderealLon)) <= 10,
        `Lagna diff exceeded 10': ${arcMinDiff(chart.core.lagna.siderealLongitude, lagnaRef.siderealLon).toFixed(2)}'`
      );

      // Moon within 0°10'
      const moon = chart.planets.find((p) => p.graha === "moon")!;
      const moonRef = parseRefLongitude(tc.expected.moon);
      assert.equal(moon.rashi, moonRef.rashi, "Moon sign mismatch");
      assert.ok(
        Math.abs(arcMinDiff(moon.siderealLongitude, moonRef.siderealLon)) <= 10,
        `Moon diff exceeded 10': ${arcMinDiff(moon.siderealLongitude, moonRef.siderealLon).toFixed(2)}'`
      );

      // Nakshatra & Pada
      assert.equal(chart.core.nakshatra.name, tc.expected.nakshatra);
      assert.equal(chart.core.nakshatra.pada, tc.expected.pada);

      // Dasha balance within ~31 days
      assert.ok(chart.core.dashaBalanceAtBirth);
      assert.equal(chart.core.dashaBalanceAtBirth.lord, tc.expected.dasha.lord);
      const balanceDiffDays = Math.abs(
        dashaBalanceDays(chart.core.dashaBalanceAtBirth) -
          dashaBalanceDays(tc.expected.dasha)
      );
      assert.ok(balanceDiffDays <= 31, `Dasha balance diff ${balanceDiffDays.toFixed(1)}d > 31d`);

      // Planets within 0°05'
      for (const [graha, refSpec] of Object.entries(tc.expected.planets)) {
        const p = chart.planets.find((x) => x.graha === graha)!;
        const ref = parseRefLongitude(refSpec);
        assert.equal(p.rashi, ref.rashi, `${graha} sign mismatch`);
        const diff = Math.abs(arcMinDiff(p.siderealLongitude, ref.siderealLon));
        assert.ok(diff <= 5, `${graha} diff ${diff.toFixed(2)}' > 5'`);
      }

      // Ketu exactly opposite Rahu
      const rahu = chart.planets.find((p) => p.graha === "rahu")!;
      const ketu = chart.planets.find((p) => p.graha === "ketu")!;
      const nodeSep = Math.abs(
        ((ketu.siderealLongitude - rahu.siderealLongitude + 360) % 360) - 180
      );
      assert.ok(nodeSep < 0.002, `Ketu not opposite Rahu: offset ${nodeSep}`);
    });
  }
});

describe("Task 1 — Panchangam Test: Wed 30 Dec 2026, Coimbatore, IST", () => {
  it("matches expected sunrise, sunset, Tamil date, angams, end times, and 8-part periods within 3 min", () => {
    const p = computeDailyPanchangam({
      targetDateLocal: "2026-12-30",
      latitude: 11.0168,
      longitude: 76.9558,
      timezone: "Asia/Kolkata",
      ayanamsaType: "lahiri",
      place: "Coimbatore, India",
    });

    const near = (actual: string, expected: string, label: string) => {
      const diff = Math.abs(hhmmToMinutes(actual) - hhmmToMinutes(expected));
      assert.ok(diff <= 3, `${label}: expected ${expected}, got ${actual} (diff ${diff}m)`);
    };

    near(p.sunriseLocal, "06:40", "Sunrise");
    near(p.sunsetLocal, "18:09", "Sunset");
    assert.equal(p.varaEn, "Wednesday (Budha-vara)");

    assert.ok(p.tamilDate);
    assert.equal(p.tamilDate.monthEn, "Margazhi");
    assert.equal(p.tamilDate.day, 15);

    assert.ok(p.angam);
    assert.equal(p.angam.tithi.atSunrise.name, "Krishna Saptami");
    assert.equal(p.angam.tithi.next?.name, "Krishna Ashtami");
    near(p.angam.tithi.endLocal!, "12:37", "Tithi end");

    assert.equal(p.angam.nakshatra.atSunrise.name, "Uttara Phalguni");
    assert.equal(p.angam.nakshatra.next?.name, "Hasta");
    near(p.angam.nakshatra.endLocal!, "15:37", "Nakshatra end");

    assert.equal(p.angam.yoga.atSunrise.name, "Saubhagya");
    assert.equal(p.angam.yoga.next?.name, "Shobhana");
    near(p.angam.yoga.endLocal!, "13:42", "Yoga end");

    assert.equal(p.angam.karana.atSunrise.name, "Bava");
    assert.equal(p.angam.karana.next?.name, "Balava");
    near(p.angam.karana.endLocal!, "12:37", "Karana end");

    assert.ok(p.rahuKalam && p.yamagandam && p.gulikai);
    near(p.rahuKalam.startLocal, "12:25", "Rahu kalam start");
    near(p.rahuKalam.endLocal, "13:51", "Rahu kalam end");
    near(p.yamagandam.startLocal, "08:06", "Yamagandam start");
    near(p.yamagandam.endLocal, "09:32", "Yamagandam end");
    near(p.gulikai.startLocal, "10:58", "Gulikai start");
    near(p.gulikai.endLocal, "12:25", "Gulikai end");

    // Settings metadata must be exposed
    assert.ok(p.settings);
    assert.equal(p.settings.tradition, "Thirukanitha");
    assert.equal(p.settings.ayanamsa, "lahiri");
    assert.equal(p.settings.timezone, "Asia/Kolkata");
  });

  it("handles skipped/repeated invariants across all 31 days of Dec 2026", () => {
    for (let day = 1; day <= 31; day++) {
      const date = `2026-12-${String(day).padStart(2, "0")}`;
      const p = computeDailyPanchangam({
        targetDateLocal: date,
        latitude: 11.0168,
        longitude: 76.9558,
        timezone: "Asia/Kolkata",
        ayanamsaType: "lahiri",
      });
      assert.ok(p.angam);
      assert.ok(p.tamilDate && p.tamilDate.day >= 1 && p.tamilDate.day <= 32);
      assert.equal(p.angam.tithi.isRepeated, p.angam.tithi.transitions.length === 0);
      assert.equal(p.angam.tithi.hasSkipped, p.angam.tithi.transitions.length >= 2);
      assert.ok(p.angam.karana.transitions.length >= 1, `Expected >=1 karana change on ${date}`);
    }
  });
});

describe("Task 1 — Timezone, Midnight, Boundary & Unknown-Time Edge Cases", () => {
  it("handles historical 1942-1945 wartime IST (UTC+6:30)", () => {
    assert.equal(
      localToUtcIso("1942-09-02", "12:00", "Asia/Kolkata"),
      "1942-09-02T05:30:00.000Z"
    );
    assert.equal(
      localToUtcIso("1943-06-15", "12:00", "Asia/Kolkata"),
      "1943-06-15T05:30:00.000Z"
    );
    assert.equal(
      localToUtcIso("1945-10-16", "12:00", "Asia/Kolkata"),
      "1945-10-16T06:30:00.000Z"
    );
  });

  it("handles international DST timezones and midnight crossings", () => {
    assert.equal(
      localToUtcIso("2026-07-01", "12:00", "America/New_York"),
      "2026-07-01T16:00:00.000Z"
    );
    assert.equal(
      localToUtcIso("2026-01-15", "12:00", "America/New_York"),
      "2026-01-15T17:00:00.000Z"
    );
    assert.equal(
      localToUtcIso("2026-07-01", "12:00", "Europe/London"),
      "2026-07-01T11:00:00.000Z"
    );
    assert.equal(
      localToUtcIso("2026-12-29", "23:55", "Asia/Kolkata"),
      "2026-12-29T18:25:00.000Z"
    );
    assert.equal(
      localToUtcIso("2026-12-30", "00:05", "Asia/Kolkata"),
      "2026-12-29T18:35:00.000Z"
    );
  });

  it("detects Lagna boundary shift cleanly across a few minutes", () => {
    // Test A Lagna is Simmam 1°27' at 06:30 IST -> ~7 min earlier should be Kadagam!
    const before = computeVedicChart(
      makeInput({ date: "1995-08-15", time: "06:20", lat: 11.0168, lon: 76.9558, tz: "Asia/Kolkata", place: "Coimbatore", country: "India" }),
      "en",
      "jpl-lahiri-v6"
    );
    const after = computeVedicChart(
      makeInput({ date: "1995-08-15", time: "06:30", lat: 11.0168, lon: 76.9558, tz: "Asia/Kolkata", place: "Coimbatore", country: "India" }),
      "en",
      "jpl-lahiri-v6"
    );
    assert.equal(before.core.lagna.rashi, "Karka");
    assert.equal(after.core.lagna.rashi, "Simha");
  });

  it("flags unknown birth time explicitly", () => {
    const chart = computeVedicChart(
      makeInput({
        date: "1995-08-15",
        time: "12:00",
        lat: 11.0168,
        lon: 76.9558,
        tz: "Asia/Kolkata",
        place: "Coimbatore",
        country: "India",
        precision: "unknown",
      }),
      "en",
      "jpl-lahiri-v6"
    );
    assert.equal(chart.meta.timePrecision, "unknown");
    assert.ok(chart.flags.notes.some((n) => n.toLowerCase().includes("approximate/unknown")));
  });
});
