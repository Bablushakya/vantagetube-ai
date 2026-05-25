-- ============================================================
-- VantageTube AI — Supabase Schema (PostgreSQL)
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── 1. Users ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL DEFAULT '',
  full_name     TEXT NOT NULL DEFAULT '',
  avatar_url    TEXT,
  google_id     TEXT,
  plan          TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','pro','enterprise')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 2. User OAuth Tokens (YouTube access) ─────────────────
CREATE TABLE IF NOT EXISTS user_oauth_tokens (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  access_token  TEXT NOT NULL,
  refresh_token TEXT NOT NULL DEFAULT '',
  scope         TEXT NOT NULL DEFAULT '',
  expires_at    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id)
);

-- ── 3. YouTube Channels ───────────────────────────────────
CREATE TABLE IF NOT EXISTS youtube_channels (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  channel_id            TEXT NOT NULL,
  channel_name          TEXT NOT NULL,
  channel_handle        TEXT NOT NULL DEFAULT '',
  thumbnail_url         TEXT,
  subscriber_count      BIGINT NOT NULL DEFAULT 0,
  video_count           INT NOT NULL DEFAULT 0,
  total_views           BIGINT NOT NULL DEFAULT 0,
  watch_time_minutes    BIGINT NOT NULL DEFAULT 0,
  avg_ctr               FLOAT NOT NULL DEFAULT 0,
  avg_view_duration     INT NOT NULL DEFAULT 0,
  subscriber_growth_pct FLOAT NOT NULL DEFAULT 0,
  subscriber_growth_30d INT NOT NULL DEFAULT 0,
  view_growth_pct       FLOAT NOT NULL DEFAULT 0,
  connected_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id)
);

-- ── 4. Videos ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS videos (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  youtube_video_id TEXT NOT NULL,
  title            TEXT NOT NULL,
  thumbnail_url    TEXT,
  published_at     TIMESTAMPTZ,
  duration_seconds INT NOT NULL DEFAULT 0,
  view_count       BIGINT NOT NULL DEFAULT 0,
  like_count       INT NOT NULL DEFAULT 0,
  comment_count    INT NOT NULL DEFAULT 0,
  seo_score        INT NOT NULL DEFAULT 0 CHECK (seo_score BETWEEN 0 AND 100),
  synced_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, youtube_video_id)
);

-- ── 5. Video Analytics (daily snapshots) ──────────────────
CREATE TABLE IF NOT EXISTS video_analytics (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  video_id              TEXT NOT NULL,
  date                  DATE NOT NULL,
  views                 BIGINT NOT NULL DEFAULT 0,
  watch_time_minutes    BIGINT NOT NULL DEFAULT 0,
  avg_view_duration     INT NOT NULL DEFAULT 0,
  ctr                   FLOAT NOT NULL DEFAULT 0,
  impressions           BIGINT NOT NULL DEFAULT 0,
  likes                 INT NOT NULL DEFAULT 0,
  comments              INT NOT NULL DEFAULT 0,
  shares                INT NOT NULL DEFAULT 0,
  retention_rate        FLOAT NOT NULL DEFAULT 0,
  revenue_usd           FLOAT NOT NULL DEFAULT 0,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, video_id, date)
);

-- ── 6. AI Generations ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_generations (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tool_type   TEXT NOT NULL CHECK (tool_type IN ('title','description','tags','thumbnail')),
  prompt      TEXT NOT NULL DEFAULT '',
  output      TEXT NOT NULL DEFAULT '',
  tokens_used INT NOT NULL DEFAULT 0,
  model_name  TEXT NOT NULL DEFAULT '',
  favorite    BOOLEAN NOT NULL DEFAULT FALSE,
  metadata    JSONB NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 7. Thumbnails ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS thumbnails (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prompt      TEXT NOT NULL,
  image_url   TEXT,
  style       TEXT NOT NULL DEFAULT 'tech',
  video_title TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 8. Usage Metrics (daily per user) ────────────────────
CREATE TABLE IF NOT EXISTS usage_metrics (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date          DATE NOT NULL,
  request_count INT NOT NULL DEFAULT 0,
  tokens_used   INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, date)
);

-- ── 9. User Settings ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_settings (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id              UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email_notifications  BOOLEAN NOT NULL DEFAULT TRUE,
  weekly_digest        BOOLEAN NOT NULL DEFAULT TRUE,
  generation_alerts    BOOLEAN NOT NULL DEFAULT FALSE,
  theme                TEXT NOT NULL DEFAULT 'dark',
  language             TEXT NOT NULL DEFAULT 'en',
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id)
);

-- ── 10. Trending Topics Cache ─────────────────────────────
CREATE TABLE IF NOT EXISTS trending_topics (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  niche          TEXT NOT NULL,
  title          TEXT NOT NULL,
  viral_score    INT NOT NULL DEFAULT 0,
  search_volume  TEXT NOT NULL DEFAULT 'Medium',
  competition    TEXT NOT NULL DEFAULT 'Medium',
  keywords       TEXT[] NOT NULL DEFAULT '{}',
  cached_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 11. API Keys ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS api_keys (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  key_hash      TEXT NOT NULL,
  key_prefix    TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_used_at  TIMESTAMPTZ
);

-- ── Indexes ───────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_videos_user_id          ON videos(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_generations_user_id  ON ai_generations(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_generations_tool_type ON ai_generations(tool_type);
CREATE INDEX IF NOT EXISTS idx_usage_metrics_user_date ON usage_metrics(user_id, date);
CREATE INDEX IF NOT EXISTS idx_video_analytics_video   ON video_analytics(video_id);
CREATE INDEX IF NOT EXISTS idx_trending_niche          ON trending_topics(niche);

-- ── Updated_at trigger ────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER users_updated_at
  BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER channels_updated_at
  BEFORE UPDATE ON youtube_channels FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER ai_generations_updated_at
  BEFORE UPDATE ON ai_generations FOR EACH ROW EXECUTE FUNCTION set_updated_at();
