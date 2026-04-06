import { Router } from 'express';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { generateContent } from '../services/ai-generator.js';
import { createGenerationRecord, getUserGenerations, updateGenerationStatus, getGenerationById } from '../services/supabase.js';
import type { GenerationRequest } from '../types/index.js';

const router = Router();

const generationSchema = z.object({
  type: z.enum(['video', 'image']),
  prompt: z.string().min(1).max(1000),
  negativePrompt: z.string().max(500).optional(),
  aspectRatio: z.string().optional(),
  style: z.string().optional(),
  duration: z.string().optional(),
  seed: z.number().optional(),
  provider: z.enum(['huggingface', 'openrouter']).default('huggingface'),
});

// Get user ID from header (in production, use proper auth middleware)
function getUserId(req: Request): string {
  return req.headers['x-user-id'] as string || 'anonymous';
}

// POST /api/generate - Create a new generation
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const validation = generationSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors });
    }

    const request: GenerationRequest = validation.data;
    const userId = getUserId(req);

    // Create initial record
    const record = await createGenerationRecord({
      user_id: userId,
      type: request.type,
      prompt: request.prompt,
      negative_prompt: request.negativePrompt,
      aspect_ratio: request.aspectRatio,
      style: request.style,
      duration: request.duration,
      seed: request.seed,
      provider: request.provider,
      status: 'processing',
    });

    // Start generation in background
    (async () => {
      try {
        const result = await generateContent(request);
        if (result.success && result.resultUrl) {
          await updateGenerationStatus(record.id, 'completed', result.resultUrl);
        } else {
          await updateGenerationStatus(record.id, 'failed', undefined, result.error);
        }
      } catch (error) {
        console.error('Background generation error:', error);
        await updateGenerationStatus(
          record.id,
          'failed',
          undefined,
          error instanceof Error ? error.message : 'Unknown error'
        );
      }
    })();

    res.status(201).json({
      id: record.id,
      status: 'processing',
      type: record.type,
      prompt: record.prompt,
      createdAt: record.created_at,
    });
  } catch (error) {
    console.error('Generation error:', error);
    res.status(500).json({ error: 'Failed to start generation' });
  }
});

// GET /api/generations - Get user's generations
router.get('/generations', async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const limit = parseInt(req.query.limit as string) || 20;
    const generations = await getUserGenerations(userId, limit);

    res.json(generations);
  } catch (error) {
    console.error('Fetch generations error:', error);
    res.status(500).json({ error: 'Failed to fetch generations' });
  }
});

// GET /api/generations/:id - Get specific generation
router.get('/generations/:id', async (req: Request, res: Response) => {
  try {
    const generation = await getGenerationById(req.params.id);
    if (!generation) {
      return res.status(404).json({ error: 'Generation not found' });
    }

    res.json(generation);
  } catch (error) {
    console.error('Fetch generation error:', error);
    res.status(500).json({ error: 'Failed to fetch generation' });
  }
});

// POST /api/generate/sync - Synchronous generation (for testing)
router.post('/generate/sync', async (req: Request, res: Response) => {
  try {
    const validation = generationSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors });
    }

    const request: GenerationRequest = validation.data;
    const userId = getUserId(req);

    // Create record
    const record = await createGenerationRecord({
      user_id: userId,
      type: request.type,
      prompt: request.prompt,
      negative_prompt: request.negativePrompt,
      aspect_ratio: request.aspectRatio,
      style: request.style,
      duration: request.duration,
      seed: request.seed,
      provider: request.provider,
      status: 'processing',
    });

    // Generate content
    const result = await generateContent(request);

    if (result.success && result.resultUrl) {
      await updateGenerationStatus(record.id, 'completed', result.resultUrl);
      res.json({
        id: record.id,
        status: 'completed',
        type: record.type,
        prompt: record.prompt,
        resultUrl: result.resultUrl,
        createdAt: record.created_at,
      });
    } else {
      await updateGenerationStatus(record.id, 'failed', undefined, result.error);
      res.status(500).json({ error: result.error || 'Generation failed' });
    }
  } catch (error) {
    console.error('Sync generation error:', error);
    res.status(500).json({ error: 'Failed to generate content' });
  }
});

export default router;
