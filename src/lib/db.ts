import { Pool } from "pg";
import fs from "node:fs";
import path from "node:path";

interface LocalCacheData {
  charts: Record<string, unknown>;
  readings: Record<string, unknown>;
  assistant: Record<string, unknown>;
}

const LOCAL_CACHE_FILE = path.join(process.cwd(), ".astro-cache.json");

let pgPool: Pool | null = null;
let memoryCache: LocalCacheData | null = null;

function getLocalCache(): LocalCacheData {
  if (memoryCache) return memoryCache;
  try {
    if (fs.existsSync(LOCAL_CACHE_FILE)) {
      const raw = fs.readFileSync(LOCAL_CACHE_FILE, "utf8");
      const parsed = JSON.parse(raw) as Partial<LocalCacheData>;
      memoryCache = {
        charts: parsed.charts ?? {},
        readings: parsed.readings ?? {},
        assistant: parsed.assistant ?? {},
      };
      return memoryCache;
    }
  } catch {
    // Reinitialize if corrupt
  }
  memoryCache = { charts: {}, readings: {}, assistant: {} };
  return memoryCache;
}

function persistLocalCache(cache: LocalCacheData) {
  try {
    fs.writeFileSync(LOCAL_CACHE_FILE, JSON.stringify(cache), "utf8");
  } catch {
    // Keep in memory if filesystem is read-only
  }
}

export function getPgPool(): Pool | null {
  if (!process.env.DATABASE_URL) return null;
  if (!pgPool) {
    pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
    });
  }
  return pgPool;
}

export async function getCachedChartSnapshot(
  chartHash: string,
  engineVersion: string
): Promise<{ id: string; payload: unknown } | null> {
  const pool = getPgPool();
  if (pool) {
    try {
      const res = await pool.query(
        `SELECT id, payload_json
         FROM chart_snapshots
         WHERE chart_hash = $1 AND engine_version = $2
         LIMIT 1`,
        [chartHash, engineVersion]
      );
      if (res.rows[0]?.payload_json) {
        return { id: res.rows[0].id, payload: res.rows[0].payload_json };
      }
      return null;
    } catch {
      // Fallback to local cache
    }
  }

  const cache = getLocalCache();
  const key = `${chartHash}:${engineVersion}`;
  const found = cache.charts[key];
  return found ? { id: key, payload: found } : null;
}

export async function getLatestChartSnapshotByHash(
  chartHash: string
): Promise<{ id: string; payload: unknown } | null> {
  const pool = getPgPool();
  if (pool) {
    try {
      const res = await pool.query(
        `SELECT id, payload_json
         FROM chart_snapshots
         WHERE chart_hash = $1
         ORDER BY computed_at DESC
         LIMIT 1`,
        [chartHash]
      );
      if (res.rows[0]?.payload_json) {
        return { id: res.rows[0].id, payload: res.rows[0].payload_json };
      }
    } catch {
      // Fallback to local cache
    }
  }

  const cache = getLocalCache();
  const prefix = `${chartHash}:`;
  const matchingKey = Object.keys(cache.charts).find((k) => k.startsWith(prefix));
  if (!matchingKey) return null;
  return { id: matchingKey, payload: cache.charts[matchingKey] };
}

export async function saveChartSnapshot(params: {
  chartHash: string;
  provider: string;
  engineVersion: string;
  ayanamsa: string;
  nodeType: string;
  rashi: string;
  nakshatra: string;
  pada: number;
  lagna: string;
  planets: unknown;
  dashas: unknown;
  payload: unknown;
}): Promise<void> {
  const pool = getPgPool();
  if (pool) {
    try {
      await pool.query(
        `INSERT INTO chart_snapshots (
           chart_hash, provider, engine_version, ayanamsa, node_type,
           rashi, nakshatra, pada, lagna, planets_json, dasha_json, payload_json
         )
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12::jsonb)
         ON CONFLICT (chart_hash, engine_version) DO NOTHING`,
        [
          params.chartHash,
          params.provider,
          params.engineVersion,
          params.ayanamsa,
          params.nodeType,
          params.rashi,
          params.nakshatra,
          params.pada,
          params.lagna,
          JSON.stringify(params.planets),
          JSON.stringify(params.dashas),
          JSON.stringify(params.payload),
        ]
      );
      return;
    } catch {
      // Fallback
    }
  }

  const cache = getLocalCache();
  const key = `${params.chartHash}:${params.engineVersion}`;
  if (!cache.charts[key]) {
    cache.charts[key] = params.payload;
    persistLocalCache(cache);
  }
}

export async function getCachedDailyReading(
  readingHash: string
): Promise<unknown | null> {
  const pool = getPgPool();
  if (pool) {
    try {
      const res = await pool.query(
        `SELECT payload_json
         FROM ai_readings
         WHERE reading_hash = $1
         LIMIT 1`,
        [readingHash]
      );
      if (res.rows[0]?.payload_json) {
        return res.rows[0].payload_json;
      }
      return null;
    } catch {
      // Fallback
    }
  }

  const cache = getLocalCache();
  return cache.readings[readingHash] ?? null;
}

export async function saveDailyReading(params: {
  snapshotId: string;
  chartHash: string;
  cityBucket: string;
  locale: "en" | "ta";
  promptVersion: string;
  readingHash: string;
  readingDateLocal: string;
  muhurtaWindows: unknown;
  goodTimeMessage: string;
  cautionaryMessage: string;
  modelName: string;
  payload: unknown;
}): Promise<void> {
  const pool = getPgPool();
  if (pool) {
    try {
      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          params.snapshotId
        );
      await pool.query(
        `INSERT INTO ai_readings (
           snapshot_id, chart_hash, city_bucket, locale, prompt_version, reading_hash,
           reading_date, muhurta_json, good_time_message, cautionary_message,
           model_name, payload_json
         )
         VALUES ($1,$2,$3,$4,$5,$6,$7::date,$8::jsonb,$9,$10,$11,$12::jsonb)
         ON CONFLICT (reading_hash) DO UPDATE SET
           muhurta_json = EXCLUDED.muhurta_json,
           good_time_message = EXCLUDED.good_time_message,
           cautionary_message = EXCLUDED.cautionary_message,
           model_name = EXCLUDED.model_name,
           payload_json = EXCLUDED.payload_json`,
        [
          isUuid ? params.snapshotId : null,
          params.chartHash,
          params.cityBucket,
          params.locale,
          params.promptVersion,
          params.readingHash,
          params.readingDateLocal,
          JSON.stringify(params.muhurtaWindows),
          params.goodTimeMessage,
          params.cautionaryMessage,
          params.modelName,
          JSON.stringify(params.payload),
        ]
      );
      return;
    } catch {
      // Fallback
    }
  }

  const cache = getLocalCache();
  cache.readings[params.readingHash] = params.payload;
  persistLocalCache(cache);
}

export async function getCachedAssistantQuery(
  cacheKey: string
): Promise<unknown | null> {
  const pool = getPgPool();
  if (pool) {
    try {
      const res = await pool.query(
        `SELECT response_json
         FROM ai_assistant_queries
         WHERE cache_key = $1
         LIMIT 1`,
        [cacheKey]
      );
      if (res.rows[0]?.response_json) {
        return res.rows[0].response_json;
      }
      return null;
    } catch {
      // Fallback
    }
  }

  const cache = getLocalCache();
  return cache.assistant[cacheKey] ?? null;
}

export async function saveAssistantQuery(params: {
  cacheKey: string;
  chartHash: string;
  readingDateLocal: string;
  cityBucket: string;
  locale: "en" | "ta";
  focusGraha?: string;
  questionText: string;
  responseJson: unknown;
  modelName: string;
}): Promise<void> {
  const pool = getPgPool();
  if (pool) {
    try {
      await pool.query(
        `INSERT INTO ai_assistant_queries (
           cache_key, chart_hash, reading_date, city_bucket, locale,
           focus_graha, question_text, response_json, model_name
         )
         VALUES ($1,$2,$3::date,$4,$5,$6,$7,$8::jsonb,$9)
         ON CONFLICT (cache_key) DO UPDATE SET
           response_json = EXCLUDED.response_json,
           model_name = EXCLUDED.model_name`,
        [
          params.cacheKey,
          params.chartHash,
          params.readingDateLocal,
          params.cityBucket,
          params.locale,
          params.focusGraha ?? null,
          params.questionText,
          JSON.stringify(params.responseJson),
          params.modelName,
        ]
      );
      return;
    } catch {
      // Fallback
    }
  }

  const cache = getLocalCache();
  cache.assistant[params.cacheKey] = params.responseJson;
  persistLocalCache(cache);
}
