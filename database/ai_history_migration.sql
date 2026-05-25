-- ai_history_migration.sql
-- Run this script in the Supabase SQL Editor

-- 1. Rename existing columns
ALTER TABLE ai_generations RENAME COLUMN type TO tool_type;
ALTER TABLE ai_generations RENAME COLUMN content TO output;

-- 2. Add new columns
ALTER TABLE ai_generations ADD COLUMN IF NOT EXISTS prompt TEXT DEFAULT '';
ALTER TABLE ai_generations ADD COLUMN IF NOT EXISTS model_name TEXT DEFAULT '';
ALTER TABLE ai_generations ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE ai_generations ADD COLUMN IF NOT EXISTS favorite BOOLEAN DEFAULT FALSE;
ALTER TABLE ai_generations ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

-- 3. Update the existing updated_at trigger for ai_generations if it doesn't exist
CREATE OR REPLACE TRIGGER ai_generations_updated_at
  BEFORE UPDATE ON ai_generations FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 4. Re-create indexes for the renamed column
DROP INDEX IF EXISTS idx_ai_generations_type;
CREATE INDEX IF NOT EXISTS idx_ai_generations_tool_type ON ai_generations(tool_type);
