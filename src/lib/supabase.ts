import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function handleResponse<T>(promise: Promise<{ data: T | null; error: { message: string } | null }>): Promise<{ data: T | null; error: string | null }> {
  try {
    const { data, error } = await promise;
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (e: unknown) {
    const error = e as { message?: string };
    return { data: null, error: error.message || 'An error occurred' };
  }
}
