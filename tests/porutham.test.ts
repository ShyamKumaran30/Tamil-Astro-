import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CANONICAL_PORUTHAM_NAMES,
  normalizeProkeralaPoruthamResponse,
} from "@/lib/astro/prokeralaPorutham";
import {
  checkExplainRateLimit,
  sanitizeExplainResults,
} from "@/lib/astro/explainGuard";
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

    assert.equal(out.source, "prokerala");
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
