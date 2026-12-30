CREATE TABLE IF NOT EXISTS ai_assistant_queries (
  id BIGSERIAL PRIMARY KEY,
  cache_key TEXT NOT NULL UNIQUE,
  chart_hash TEXT NOT NULL,
  reading_date DATE NOT NULL,
  city_bucket TEXT NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('en', 'ta')),
  focus_graha TEXT,
  question_text TEXT NOT NULL,
  response_json JSONB NOT NULL,
  model_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_assistant_chart_date
  ON ai_assistant_queries (chart_hash, reading_date, locale);
