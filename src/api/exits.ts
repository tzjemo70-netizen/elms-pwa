import { supabase, handleResponse } from '../lib/supabase';
import { authApi } from './auth';
import { auditApi } from './audit';
import type { ExitRequest, ApiResponse } from '../types';

export const exitsApi = {
  async list(filters?: { status?: string }): Promise<ExitRequest[]> {
    let query = supabase
      .from('exit_requests')
      .select(`
        *,
        employees!exit_requests_employee_id_fkey (name, department, position)
      `);

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    const { data } = await handleResponse(query.order('created_at', { ascending: false }));

    return (data || []).map((item: Record<string, unknown>) => ({
      ...item,
      employee: (item.employees as Record<string, unknown>)?.name as string,
      department: (item.employees as Record<string, unknown>)?.department as string,
      position: (item.employees as Record<string, unknown>)?.position as string,
    })) as ExitRequest[];
  },

  async get(id: string): Promise<ExitRequest | null> {
    const { data } = await handleResponse(
      supabase.from('exit_requests').select('*').eq('id', id).single()
    );
    return data;
  },

  async submit(data: { employeeId: string; exitType: string; exitDate: string; reason: string; handoverNotes?: string }): Promise<ApiResponse> {
    const { data: existing } = await handleResponse(
      supabase.from('exit_requests').select('id').eq('employee_id', data.employeeId).eq('status', 'pending')
    );

    if (existing && existing.length > 0) {
      return { success: false, message: 'You already have a pending exit request' };
    }

    const { error } = await handleResponse(
      supabase.from('exit_requests').insert({
        employee_id: data.employeeId,
        exit_type: data.exitType,
        exit_date: data.exitDate,
        reason: data.reason,
        handover_notes: data.handoverNotes || null,
        status: 'pending',
        clearance_it: 'pending',
        clearance_hr: 'pending',
        clearance_finance: 'pending',
        clearance_stores: 'pending',
      })
    );

    if (error) {
      return { success: false, message: error };
    }

    await auditApi.log('Exit Request Submitted', `Submitted ${data.exitType} exit request`);
    return { success: true, message: 'Exit request submitted successfully' };
  },

  async updateStatus(id: string, status: 'approved' | 'rejected'): Promise<ApiResponse> {
    const session = authApi.getSession();

    const { error } = await handleResponse(
      supabase.from('exit_requests')
        .update({
          status,
          approved_by: session?.userId,
        })
        .eq('id', id)
    );

    if (error) {
      return { success: false, message: error };
    }

    await auditApi.log(`Exit ${status}`, `Exit request ${status}`);
    return { success: true, message: `Exit request ${status}` };
  },

  async updateClearance(id: string, dept: 'it' | 'hr' | 'finance' | 'stores', status: 'pending' | 'completed'): Promise<ApiResponse> {
    const columnMap = {
      it: 'clearance_it',
      hr: 'clearance_hr',
      finance: 'clearance_finance',
      stores: 'clearance_stores',
    };

    const column = columnMap[dept];

    const { error } = await handleResponse(
      supabase.from('exit_requests').update({ [column]: status }).eq('id', id)
    );

    if (error) {
      return { success: false, message: error };
    }

    await auditApi.log('Clearance Updated', `${dept.toUpperCase()} clearance set to ${status}`);
    return { success: true, message: 'Clearance updated successfully' };
  },
};
