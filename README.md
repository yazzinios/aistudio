# AI Studio

A modern AI-powered video and image generation platform with a beautiful dark-themed interface.

## Features

- **Text-to-Video**: Generate videos from text prompts using AI models
- **Image Generation**: Create stunning images from text descriptions
- **Gallery**: Browse and manage your generated content
- **Dashboard**: Track your generation statistics and usage

## Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: Express.js + TypeScript
- **Database**: Supabase (PostgreSQL)
- **AI Providers**: Hugging Face, OpenRouter

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Hugging Face API key
- OpenRouter API key

### Installation

1. Clone the repository
2. Install frontend dependencies:
```bash
cd saas-landing
npm install
```

3. Install backend dependencies:
```bash
cd ../ai-studio-backend
npm install
```

### Configuration

Create a `.env` file in the backend directory:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
HUGGINGFACE_API_KEY=your_huggingface_key
OPENROUTER_API_KEY=your_openrouter_key
PORT=3000
```

### Database Setup

Run the SQL schema in your Supabase SQL Editor:

```sql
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

CREATE INDEX IF NOT EXISTS idx_generations_user_id ON generations(user_id);
CREATE INDEX IF NOT EXISTS idx_generations_created_at ON generations(created_at DESC);

ALTER TABLE generations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own generations" ON generations
  FOR SELECT USING (user_id = auth.uid() OR user_id = 'anonymous');

CREATE POLICY "Anyone can create generations" ON generations
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own generations" ON generations
  FOR UPDATE USING (user_id = auth.uid() OR user_id = 'anonymous');

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_generations_updated_at
  BEFORE UPDATE ON generations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### Running the Application

1. Start the backend:
```bash
cd ai-studio-backend
npm run build
npm start
```

2. Start the frontend (in another terminal):
```bash
cd saas-landing
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/generate` | Start async generation |
| POST | `/api/generate/sync` | Synchronous generation |
| GET | `/api/generations` | List all generations |
| GET | `/api/generations/:id` | Get specific generation |

## License

MIT"# aistudio" 
"# aistudio" 
