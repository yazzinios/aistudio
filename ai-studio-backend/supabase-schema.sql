-- AI Studio Database Schema for Supabase
-- Run this SQL in your Supabase SQL Editor

-- Create generations table
CREATE TABLE IF NOT EXISTS generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'anonymous',
  type TEXT NOT NULL CHECK (type IN ('video', 'image')),
  prompt TEXT NOT NULL,
  negative_prompt TEXT,
  aspect_ratio TEXT,
  style TEXT,
  duration TEXT,
  seed INTEGER,
  provider TEXT NOT NULL DEFAULT 'huggingface' CHECK (provider IN ('huggingface', 'openrouter')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  result_url TEXT,
  error TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_generations_user_id ON generations(user_id);
CREATE INDEX IF NOT EXISTS idx_generations_created_at ON generations(created_at DESC);

-- Enable Row Level Security
ALTER TABLE generations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own generations
CREATE POLICY "Users can view own generations" ON generations
  FOR SELECT USING (user_id = auth.uid() OR user_id = 'anonymous');

-- Policy: Anyone can create generations (for demo purposes)
CREATE POLICY "Anyone can create generations" ON generations
  FOR INSERT WITH CHECK (true);

-- Policy: Users can update their own generations
CREATE POLICY "Users can update own generations" ON generations
  FOR UPDATE USING (user_id = auth.uid() OR user_id = 'anonymous');

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_generations_updated_at ON generations;
CREATE TRIGGER update_generations_updated_at
  BEFORE UPDATE ON generations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
