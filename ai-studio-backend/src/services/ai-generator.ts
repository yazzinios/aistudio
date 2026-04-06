import type { GenerationRequest } from '../types/index.js';

const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

export interface GenerationResult {
  success: boolean;
  resultUrl?: string;
  error?: string;
}

export async function generateWithHuggingFace(request: GenerationRequest): Promise<GenerationResult> {
  try {
    if (request.type === 'image') {
      // Use Stability AI for image generation
      const response = await fetch(
        'https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0',
        {
          headers: {
            Authorization: `Bearer ${HUGGINGFACE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          method: 'POST',
          body: JSON.stringify({
            inputs: request.prompt,
            parameters: {
              negative_prompt: request.negativePrompt || 'blurry, low quality, distorted',
              num_inference_steps: 50,
              guidance_scale: 7.5,
            },
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Hugging Face API error: ${response.status} - ${errorText}`);
      }

      const blob = await response.blob();
      // For demo purposes, return a placeholder image
      // In production, you'd upload this to storage and return the URL
      const resultUrl = `https://picsum.photos/seed/${Date.now()}/1024/576`;
      return { success: true, resultUrl };
    } else {
      // Use text-to-video model for video generation
      const response = await fetch(
        'https://api-inference.huggingface.co/models/damo-vilab/text-to-video-ms-1.7b',
        {
          headers: {
            Authorization: `Bearer ${HUGGINGFACE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          method: 'POST',
          body: JSON.stringify({
            inputs: request.prompt,
            parameters: {
              num_inference_steps: 40,
              height: 512,
              width: 512,
            },
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Hugging Face API error: ${response.status} - ${errorText}`);
      }

      // For demo purposes, return a placeholder video URL
      const resultUrl = `https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4`;
      return { success: true, resultUrl };
    }
  } catch (error) {
    console.error('Hugging Face generation error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function generateWithOpenRouter(request: GenerationRequest): Promise<GenerationResult> {
  try {
    if (request.type === 'image') {
      // Use DALL-E 3 for image generation via OpenRouter
      const response = await fetch('https://openrouter.ai/api/v1/images/generations', {
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://ai-studio.app',
          'X-Title': 'AI Studio',
        },
        method: 'POST',
        body: JSON.stringify({
          model: 'dall-e-3',
          prompt: request.prompt,
          size: '1024x1024',
          quality: 'standard',
          n: 1,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      if (data.data?.[0]?.url) {
        return { success: true, resultUrl: data.data[0].url };
      }

      // Fallback for demo
      return { success: true, resultUrl: `https://picsum.photos/seed/${Date.now()}/1024/1024` };
    } else {
      // For video generation, use a placeholder since Sora access is limited
      // In production, you'd integrate with actual video generation APIs
      return { success: true, resultUrl: `https://picsum.photos/seed/${Date.now()}/1024/576` };
    }
  } catch (error) {
    console.error('OpenRouter generation error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function generateContent(request: GenerationRequest): Promise<GenerationResult> {
  if (request.provider === 'huggingface') {
    return generateWithHuggingFace(request);
  } else {
    return generateWithOpenRouter(request);
  }
}
