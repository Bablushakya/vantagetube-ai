-- ============================================================
-- VantageTube AI — Row Level Security (RLS) Policies
-- Run AFTER schema.sql in Supabase SQL Editor
-- ============================================================

-- ── Enable RLS on all tables ──────────────────────────────
ALTER TABLE users              ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_oauth_tokens  ENABLE ROW LEVEL SECURITY;
ALTER TABLE youtube_channels   ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos             ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_analytics    ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_generations     ENABLE ROW LEVEL SECURITY;
ALTER TABLE thumbnails         ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_metrics      ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings      ENABLE ROW LEVEL SECURITY;
ALTER TABLE trending_topics    ENABLE ROW LEVEL SECURITY;

-- ── NOTE: Our backend uses the SERVICE ROLE KEY which bypasses RLS.
-- These policies protect direct Supabase client (anon key) access.

-- ── Users ─────────────────────────────────────────────────
CREATE POLICY "users_select_own" ON users
  FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "users_update_own" ON users
  FOR UPDATE USING (auth.uid()::text = id::text);

-- ── OAuth Tokens ───────────────────────────────────────────
CREATE POLICY "oauth_tokens_own" ON user_oauth_tokens
  FOR ALL USING (auth.uid()::text = user_id::text);

-- ── YouTube Channels ──────────────────────────────────────
CREATE POLICY "channels_own" ON youtube_channels
  FOR ALL USING (auth.uid()::text = user_id::text);

-- ── Videos ────────────────────────────────────────────────
CREATE POLICY "videos_own" ON videos
  FOR ALL USING (auth.uid()::text = user_id::text);

-- ── Video Analytics ───────────────────────────────────────
CREATE POLICY "analytics_own" ON video_analytics
  FOR ALL USING (auth.uid()::text = user_id::text);

-- ── AI Generations ────────────────────────────────────────
CREATE POLICY "ai_generations_own" ON ai_generations
  FOR ALL USING (auth.uid()::text = user_id::text);

-- ── Thumbnails ────────────────────────────────────────────
CREATE POLICY "thumbnails_own" ON thumbnails
  FOR ALL USING (auth.uid()::text = user_id::text);

-- ── Usage Metrics ─────────────────────────────────────────
CREATE POLICY "usage_metrics_own" ON usage_metrics
  FOR ALL USING (auth.uid()::text = user_id::text);

-- ── User Settings ─────────────────────────────────────────
CREATE POLICY "user_settings_own" ON user_settings
  FOR ALL USING (auth.uid()::text = user_id::text);

-- ── Trending Topics — public read ─────────────────────────
CREATE POLICY "trending_public_read" ON trending_topics
  FOR SELECT USING (TRUE);
