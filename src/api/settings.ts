import { supabase, handleResponse } from '../lib/supabase';
import type { ApiResponse } from '../types';

export const settingsApi = {
  async get(key: string): Promise<string | null> {
    const { data } = await handleResponse<{ value: string }>(
      supabase.from('company_settings').select('value').eq('key', key).single()
    );
    return data?.value || null;
  },

  async set(key: string, value: string): Promise<ApiResponse> {
    const { error } = await handleResponse(
      supabase.from('company_settings').upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' })
    );

    if (error) {
      return { success: false, message: error };
    }

    return { success: true, message: 'Setting updated successfully' };
  },

  async getAll(): Promise<Record<string, string>> {
    const { data } = await handleResponse<{ key: string; value: string }[]>(
      supabase.from('company_settings').select('key, value')
    );

    const settings: Record<string, string> = {};
    (data || []).forEach(item => {
      settings[item.key] = item.value;
    });
    return settings;
  },
};
