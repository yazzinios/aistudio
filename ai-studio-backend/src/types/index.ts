export interface GenerationRequest {
  type: 'video' | 'image';
  prompt: string;
  negativePrompt?: string;
  aspectRatio?: string;
  style?: string;
  duration?: string;
  seed?: number;
  provider: 'huggingface' | 'openrouter';
}

export interface GenerationResponse {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  type: 'video' | 'image';
  prompt: string;
  resultUrl?: string;
  error?: string;
  createdAt: string;
  userId: string;
}

export interface User {
  id: string;
  email: string;
  createdAt: string;
}

export interface GenerationRecord {
  id: string;
  user_id: string;
  type: 'video' | 'image';
  prompt: string;
  negative_prompt?: string;
  aspect_ratio?: string;
  style?: string;
  duration?: string;
  seed?: number;
  provider: 'huggingface' | 'openrouter';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result_url?: string;
  error?: string;
  created_at: string;
  updated_at: string;
}
