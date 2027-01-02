import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CANONICAL_PORUTHAM_NAMES,
  normalizeProkeralaPoruthamResponse,
} from "@/lib/astro/prokeralaPorutham";
import {
  checkExplainRateLimit,
  sanitizeExplainPerson,
  sanitizeExplainResults,
} from "@/lib/astro/explainGuard";
import { buildDeepPoruthamAnalysis } from "@/lib/astro/poruthamDeepAnalysis";
import { checkMoonUncertainty } from "@/lib/astro/poruthamUncertainty";
import { localToUtcIso } from "@/lib/astro/normalizeInput";
import { computeMoonStarQuick } from "@/lib/astro/vedicEngine";
import { getCloudflareAiBinding, getServerEnv } from "@/lib/cloudflareEnv";

describe("Prokerala 10 Porutham Normalizer", () => {
  const sampleProkeralaPayload = {
    status: "ok",
    data: {
      maximum_points: 10,
      obtained_points: 7,
      message: { type: "good", description: "Good traditional match." },
      matches: [
        { id: 1, name: "Dina Porutham", has_porutham: true, points: 1, description: "Favourable daily harmony." },
        { id: 2, name: "Gana Porutham", has_porutham: true, points: 1, description: "Temperament matches." },
        { id: 3, name: "Mahendra Porutham", has_porutham: false, points: 0, description: "Traditional Mahendra not matched." },
        { id: 4, name: "Stree Deergha Porutham", has_porutham: true, points: 1, description: "Long-term prosperity favourable." },
        { id: 5, name: "Yoni Porutham", has_porutham: true, points: 1, description: "Compatible Yoni." },
        { id: 6, name: "Rasi Porutham", has_porutham: true, points: 1, description: "Rasi placement compatible." },
        { id: 7, name: "Rasi Adhipathi", has_porutham: true, points: 1, description: "Friendly Rasi lords." },
        { id: 8, name: "Vasya Porutham", has_porutham: false, points: 0, description: "No Vasya match." },
        { id: 9, name: "Rajju Porutham", has_porutham: false, points: 0, description: "Same Rajju group — review with astrologer." },
        { id: 10, name: "Vedha Porutham", has_porutham: true, points: 1, description: "No Vedha affliction." },
      ],
    },
  };

  it("normalizes all 10 canonical poruthams and keeps separate Rajju & Vedhai warnings", () => {
    const out = normalizeProkeralaPoruthamResponse(sampleProkeralaPayload, {
      locale: "en",
      bride: { rashi: "Karka", nakshatra: "Pushya", pada: 1 },
      groom: { rashi: "Kumbha", nakshatra: "Shatabhisha", pada: 1 },
    });

    assert.equal(out.source, "verified-engine");
    assert.equal(out.score, 7);
    assert.equal(out.maximumScore, 10);
    assert.deepEqual(
      out.matches.map((m) => m.name),
      [...CANONICAL_PORUTHAM_NAMES]
    );
    assert.equal(out.rajjuWarning.active, true);
    assert.equal(out.rajjuWarning.kind, "Rajju");
    assert.equal(out.vedhaiWarning.active, false);
    assert.equal(out.vedhaiWarning.kind, "Vedhai");
    // Ensure vendor name is NEVER exposed in normalized output
    assert.equal(/prokerala/i.test(JSON.stringify(out)), false);
  });

  it("parses exact live Prokerala system=tamil EN & TA responses (total_points, Veda, Rasi Lord, ரஜ்ஜி, ராசியாதிபதி)", () => {
    const liveEn = {
      status: "ok",
      data: {
        girl_info: {
          nakshatra: { id: 21, name: "Shravana", pada: 4 },
          rasi: { id: 9, name: "Makara", lord: { name: "Saturn", vedic_name: "Shani" } },
        },
        boy_info: {
          nakshatra: { id: 7, name: "Pushya", pada: 1 },
          rasi: { id: 3, name: "Karka", lord: { name: "Moon", vedic_name: "Chandra" } },
        },
        maximum_points: 10,
        total_points: 5.5,
        message: { type: "Average", description: "Marriage compatibility is Madhyama." },
        matches: [
          { id: 1, name: "Dina Porutham", has_porutham: false },
          { id: 2, name: "Gana Porutham", has_porutham: true },
          { id: 3, name: "Mahendra Porutham", has_porutham: false },
          { id: 4, name: "Stree Deergha Porutham", has_porutham: true },
          { id: 5, name: "Yoni Porutham", has_porutham: false },
          { id: 6, name: "Veda Porutham", has_porutham: true },
          { id: 7, name: "Rajju Porutham", has_porutham: true },
          { id: 8, name: "Rasi Porutham", has_porutham: true },
          { id: 9, name: "Rasi Lord Porutham", has_porutham: true },
          { id: 10, name: "Vasya Porutham", has_porutham: false },
        ],
      },
    };
    const enOut = normalizeProkeralaPoruthamResponse(liveEn, {
      locale: "en",
      bride: { rashi: "Makara", nakshatra: "Shravana", pada: 4 },
      groom: { rashi: "Karka", nakshatra: "Pushya", pada: 1 },
    });
    assert.equal(enOut.score, 5.5);
    assert.equal(enOut.matchedCount, 6);
    assert.equal(enOut.rajjuWarning.active, false);
    assert.equal(enOut.vedhaiWarning.active, false);
    assert.equal(
      enOut.matches.find((m) => m.name === "Rasiyathipathi")?.brideValue,
      "Makara (Shani)"
    );

    const liveTa = {
      status: "ok",
      data: {
        girl_info: {
          nakshatra: { id: 21, name: "திருவோணம்", pada: 4 },
          rasi: { id: 9, name: "மகரம்", lord: { name: "சனி", vedic_name: "சனி" } },
        },
        boy_info: {
          nakshatra: { id: 7, name: "பூசம்", pada: 1 },
          rasi: { id: 3, name: "கடகம்", lord: { name: "சந்திரன்", vedic_name: "சந்திரன்" } },
        },
        maximum_points: 10,
        total_points: 5.5,
        message: { type: "திருப்திகரமான பொருத்தம்", description: "திருமண பொருத்தம் திருப்திகரமாக உள்ளது" },
        matches: [
          { id: 1, name: "தினப் பொருத்தம்", has_porutham: false },
          { id: 2, name: "கணப் பொருத்தம்", has_porutham: true },
          { id: 3, name: "மகேந்திர பொருத்தம்", has_porutham: false },
          { id: 4, name: "ஸ்ரீ தீர்க்க பொருத்தம்", has_porutham: true },
          { id: 5, name: "யோனி பொருத்தம்", has_porutham: false },
          { id: 6, name: "வேதை பொருத்தம்", has_porutham: true },
          { id: 7, name: "ரஜ்ஜி பொருத்தம்", has_porutham: true },
          { id: 8, name: "ராசி பொருத்தம்", has_porutham: true },
          { id: 9, name: "ராசியாதிபதி பொருத்தம்", has_porutham: true },
          { id: 10, name: "வசிய பொருத்தம்", has_porutham: false },
        ],
      },
    };
    const taOut = normalizeProkeralaPoruthamResponse(liveTa, {
      locale: "ta",
      bride: { rashi: "Makara", nakshatra: "Shravana", pada: 4 },
      groom: { rashi: "Karka", nakshatra: "Pushya", pada: 1 },
    });
    assert.equal(taOut.score, 5.5);
    assert.equal(taOut.matchedCount, 6);
    assert.equal(taOut.matches.find((m) => m.name === "Dinam")?.brideValue, "திருவோணம் P4");
    assert.equal(
      taOut.matches.find((m) => m.name === "Rasiyathipathi")?.groomValue,
      "கடகம் (சந்திரன்)"
    );
    // Rich explanations must be populated and free of vendor names
    const dinamTa = taOut.matches.find((m) => m.name === "Dinam")!;
    assert.ok(dinamTa.comparisonBasis.includes("14-ம் நட்சத்திரம்"));
    assert.ok(dinamTa.meaning.length > 20);
    assert.ok(dinamTa.reason.length > 30);
    assert.ok(dinamTa.guidance.length > 15);
    assert.equal(/prokerala/i.test(JSON.stringify(enOut)), false);
    assert.equal(/prokerala/i.test(JSON.stringify(taOut)), false);
  });

  it("throws instead of inventing results when API omits poruthams", () => {
    assert.throws(
      () =>
        normalizeProkeralaPoruthamResponse(
          {
            data: {
              matches: [{ name: "Dina", has_porutham: true }],
            },
          },
          {
            locale: "en",
            bride: { rashi: "Mesha", nakshatra: "Ashwini", pada: 1 },
            groom: { rashi: "Tula", nakshatra: "Swati", pada: 2 },
          }
        ),
      /missing porutham items/i
    );
  });

  it("throws cleanly on empty/malformed API response", () => {
    assert.throws(
      () =>
        normalizeProkeralaPoruthamResponse(
          { status: "error" },
          {
            locale: "ta",
            bride: { rashi: "Mesha", nakshatra: "Ashwini", pada: 1 },
            groom: { rashi: "Tula", nakshatra: "Swati", pada: 2 },
          }
        ),
      /Unexpected response shape/i
    );
  });
});

describe("AI Explain Route Privacy & Rate Limiting", () => {
  it("strips any personal details and keeps only canonical {name, match} pairs", () => {
    const clean = sanitizeExplainResults([
      { name: "Dinam", match: true, brideName: "Secret", dob: "1995-01-01" },
      { name: "FakeRule", match: true },
      { name: "Rajju", match: false },
      { name: "Yoni", match: "yes" },
    ]);

    assert.deepEqual(clean, [
      { name: "Dinam", match: true },
      { name: "Rajju", match: false },
    ]);
  });

  it("enforces per-visitor rate limiting (10 requests per window)", () => {
    const key = "unit-test-ip-1";
    const t0 = 1_700_000_000_000;
    for (let i = 0; i < 10; i++) {
      assert.equal(checkExplainRateLimit(key, t0 + i * 100), true);
    }
    assert.equal(checkExplainRateLimit(key, t0 + 2000), false);
    // Allowed again after 10 min window expires
    assert.equal(checkExplainRateLimit(key, t0 + 10 * 60 * 1000 + 500), true);
  });
});

describe("Cloudflare Workers Runtime Env & AI Binding Helper", () => {
  it("reads secrets from Cloudflare context env before process.env and resolves AI binding", () => {
    const sym = Symbol.for("__cloudflare-context__");
    const g = globalThis as Record<PropertyKey, unknown>;
    const prevCf = g[sym];
    const prevNode = process.env.PROKERALA_CLIENT_ID;
    const prevFallback = process.env.TEST_FALLBACK_VAR;

    try {
      process.env.PROKERALA_CLIENT_ID = "node-id";
      process.env.TEST_FALLBACK_VAR = "from-process";
      const fakeAi = { run: async () => ({ response: "ok" }) };
      g[sym] = {
        env: {
          PROKERALA_CLIENT_ID: "cf-worker-id",
          AI: fakeAi,
        },
      };

      assert.equal(getServerEnv("PROKERALA_CLIENT_ID"), "cf-worker-id");
      assert.equal(getServerEnv("TEST_FALLBACK_VAR"), "from-process");
      assert.equal(getCloudflareAiBinding(), fakeAi);
    } finally {
      if (prevCf === undefined) delete g[sym];
      else g[sym] = prevCf;
      if (prevNode === undefined) delete process.env.PROKERALA_CLIENT_ID;
      else process.env.PROKERALA_CLIENT_ID = prevNode;
      if (prevFallback === undefined) delete process.env.TEST_FALLBACK_VAR;
      else process.env.TEST_FALLBACK_VAR = prevFallback;
    }
  });
});

describe("Deep Porutham Analysis & Unknown Birth Time Scan", () => {
  const swatiXshatabhishaResults = [
    { name: "Dinam" as const, match: true },
    { name: "Ganam" as const, match: false },
    { name: "Mahendram" as const, match: true },
    { name: "Sthree Deergham" as const, match: true },
    { name: "Yoni" as const, match: false },
    { name: "Rasi" as const, match: false },
    { name: "Rasiyathipathi" as const, match: true },
    { name: "Vasyam" as const, match: false },
    { name: "Rajju" as const, match: false },
    { name: "Vedhai" as const, match: true },
  ];

  it("produces rich EN & TA explanations naming Rahu, Sukran/Shani, Chandran, Guru without vendor or fear words", () => {
    for (const locale of ["en", "ta"] as const) {
      const analysis = buildDeepPoruthamAnalysis({
        locale,
        score: 4.5,
        maximumScore: 10,
        results: swatiXshatabhishaResults,
        bride: { rashi: "Tula", nakshatra: "Swati", pada: 3, uncertain: true },
        groom: { rashi: "Kumbha", nakshatra: "Shatabhisha", pada: 1, uncertain: false },
      });

      assert.equal(analysis.scoreBand, "needs_review");
      assert.equal(analysis.strengths.length, 5);
      assert.equal(analysis.watchouts.length, 5);
      // Critical watchout (Rajju) must be surfaced FIRST
      assert.equal(analysis.watchouts[0].critical, true);
      assert.ok(analysis.watchouts[0].name.includes("Rajju"));

      const planetNames = analysis.keyPlanets.map((p) => p.planet).join(" | ");
      if (locale === "en") {
        assert.ok(planetNames.includes("Chandran"));
        assert.ok(planetNames.includes("Sukran") && planetNames.includes("Shani"));
        assert.ok(planetNames.includes("Rahu"));
        assert.ok(planetNames.includes("Guru"));
      } else {
        assert.ok(planetNames.includes("சந்திரன்"));
        assert.ok(planetNames.includes("சுக்கிரன்") && planetNames.includes("சனி"));
        assert.ok(planetNames.includes("ராகு"));
        assert.ok(planetNames.includes("குரு"));
      }

      // Uncertain birth time must produce a next step telling user to confirm time
      assert.ok(
        analysis.nextSteps.some((s) =>
          locale === "en" ? /birth time/i.test(s) : s.includes("பிறப்பு நேரம்")
        )
      );

      const serialized = JSON.stringify(analysis);
      assert.equal(/prokerala/i.test(serialized), false);
      assert.equal(/\b(divorce|death|childless|விவாகரத்து|மரணம்)\b/i.test(serialized), false);
    }
  });

  it("strictly strips PII from optional explain person input", () => {
    const clean = sanitizeExplainPerson({
      rashi: "Tula",
      nakshatra: "Swati",
      pada: 3,
      uncertain: true,
      name: "Secret Name",
      dob: "2002-12-29",
      birthDate: "2002-12-29",
      birthTime: "17:07",
      place: "Coimbatore",
      country: "India",
    });

    assert.deepEqual(clean, {
      rashi: "Tula",
      nakshatra: "Swati",
      pada: 3,
      uncertain: true,
    });
    assert.equal(sanitizeExplainPerson({ rashi: "Invalid", nakshatra: "Swati", pada: 1 }), undefined);
    assert.equal(sanitizeExplainPerson({ rashi: "Tula", nakshatra: "Swati", pada: 9 }), undefined);
  });

  it("scans the full 24-hour day (00:00–23:59) when birth time is unknown", () => {
    const birthDate = "2002-12-29";
    const tz = "Asia/Kolkata";
    const noonUtc = localToUtcIso(birthDate, "12:00", tz);
    const noonMoon = computeMoonStarQuick(noonUtc, "lahiri");

    const info = checkMoonUncertainty({
      baseMoon: noonMoon,
      birthDate,
      birthUtcIso: noonUtc,
      timezone: tz,
      precision: "unknown",
    });

    assert.equal(info.uncertain, true);
    assert.ok(info.alternateNakshatras.length >= 2);
    assert.ok(info.messageEn?.includes("00:00–23:59"));
    assert.ok(info.messageTa?.includes("00:00–23:59"));
    assert.ok(info.messageEn?.includes("12:00 PM"));
  });
});
