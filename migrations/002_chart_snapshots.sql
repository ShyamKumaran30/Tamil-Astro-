CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS birth_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  label TEXT NOT NULL,
  birth_local_datetime TIMESTAMP NOT NULL,
  birth_utc TIMESTAMPTZ NOT NULL,
  latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  timezone TEXT NOT NULL,
  time_precision TEXT NOT NULL DEFAULT 'exact'
    CHECK (time_precision IN ('exact', 'approximate', 'unknown')),
  ayanamsa TEXT NOT NULL DEFAULT 'lahiri',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chart_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES birth_profiles(id) ON DELETE CASCADE,
  chart_hash TEXT NOT NULL,
  provider TEXT NOT NULL,
  engine_version TEXT NOT NULL,
  ayanamsa TEXT NOT NULL DEFAULT 'lahiri',
  node_type TEXT NOT NULL DEFAULT 'true',
  rashi TEXT NOT NULL,
  nakshatra TEXT NOT NULL,
  pada SMALLINT CHECK (pada BETWEEN 1 AND 4),
  lagna TEXT NOT NULL,
  planets_json JSONB NOT NULL,
  dasha_json JSONB NOT NULL,
  payload_json JSONB NOT NULL,
  computed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_chart_snapshots_hash_engine UNIQUE (chart_hash, engine_version)
);

CREATE INDEX IF NOT EXISTS idx_birth_profiles_user_id
  ON birth_profiles (user_id);

CREATE INDEX IF NOT EXISTS idx_chart_snapshots_profile_id
  ON chart_snapshots (profile_id);
