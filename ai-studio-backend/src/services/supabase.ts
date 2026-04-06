import { createClient } from '@supabase/supabase-js';
import type { GenerationRecord } from '../types/index.js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export async function createGenerationRecord(record: Omit<GenerationRecord, 'id' | 'created_at' | 'updated_at'>): Promise<GenerationRecord> {
  const { data, error } = await supabaseAdmin
    .from('generations')
    .insert(record)
    .select()
    .single();

  if (error) throw new Error(`Failed to create generation record: ${error.message}`);
  return data;
}

export async function updateGenerationStatus(
  id: string,
  status: GenerationRecord['status'],
  resultUrl?: string,
  error?: string
): Promise<void> {
  const updates: Partial<GenerationRecord> = { status };
  if (resultUrl) updates.result_url = resultUrl;
  if (error) updates.error = error;
  updates.updated_at = new Date().toISOString();

  const { error: updateError } = await supabaseAdmin
    .from('generations')
    .update(updates)
    .eq('id', id);

  if (updateError) throw new Error(`Failed to update generation status: ${updateError.message}`);
}

export async function getUserGenerations(userId: string, limit = 20): Promise<GenerationRecord[]> {
  const { data, error } = await supabaseAdmin
    .from('generations')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(`Failed to fetch generations: ${error.message}`);
  return data || [];
}

export async function getGenerationById(id: string): Promise<GenerationRecord | null> {
  const { data, error } = await supabaseAdmin
    .from('generations')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return null;
  return data;
}
