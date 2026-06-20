import { supabase, handleResponse } from '../lib/supabase';
import { authApi } from './auth';
import type { AuditLog, ApiResponse } from '../types';

export const auditApi = {
  async list(limit: number = 200): Promise<AuditLog[]> {
    const { data } = await handleResponse(
      supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(limit)
    );
    return data || [];
  },

  async clear(): Promise<ApiResponse> {
    const { error } = await handleResponse(
      supabase.from('audit_logs').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    );

    if (error) {
      return { success: false, message: error };
    }

    await this.log('Audit Logs Cleared', 'All audit logs cleared');
    return { success: true, message: 'Audit logs cleared successfully' };
  },

  async log(action: string, details?: string): Promise<void> {
    const session = authApi.getSession();
    await supabase.from('audit_logs').insert({
      action,
      user_name: session?.name || 'System',
      user_id: session?.userId || null,
      details: details || '',
    });
  },
};
