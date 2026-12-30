CREATE TABLE IF NOT EXISTS ai_readings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_id UUID REFERENCES chart_snapshots(id) ON DELETE SET NULL,
  chart_hash TEXT NOT NULL,
  city_bucket TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'en'
    CHECK (locale IN ('en', 'ta')),
  prompt_version TEXT NOT NULL DEFAULT 'v1',
  reading_hash TEXT NOT NULL,
  reading_date DATE NOT NULL,
  muhurta_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  good_time_message TEXT NOT NULL,
  cautionary_message TEXT NOT NULL,
  model_name TEXT NOT NULL,
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_ai_readings_hash
  ON ai_readings (reading_hash);
