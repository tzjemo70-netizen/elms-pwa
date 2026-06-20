import { supabase, handleResponse } from '../lib/supabase';
import { authApi } from './auth';
import { auditApi } from './audit';
import type { User, ApiResponse } from '../types';

export const employeesApi = {
  async list(filters?: { department?: string; status?: string; role?: string; search?: string }): Promise<User[]> {
    let query = supabase.from('employees').select('*');

    if (filters?.department) {
      query = query.eq('department', filters.department);
    }
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.role) {
      query = query.eq('role', filters.role);
    }
    if (filters?.search) {
      query = query.or(`name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
    }

    const { data } = await handleResponse(query.order('name'));
    return data || [];
  },

  async get(id: string): Promise<User | null> {
    const { data } = await handleResponse(
      supabase.from('employees').select('*').eq('id', id).single()
    );
    return data;
  },

  async create(data: Partial<User>): Promise<ApiResponse<User>> {
    const existing = await this.list({ search: data.email });
    if (existing.some(e => e.email === data.email)) {
      return { success: false, message: 'Email already exists' };
    }

    const { data: user, error } = await handleResponse<User>(
      supabase.from('employees').insert({
        ...data,
        password: data.password || 'admin123',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }).select().single()
    );

    if (error) {
      return { success: false, message: error };
    }

    await auditApi.log('Employee Added', `Added employee: ${data.name}`);
    return { success: true, message: 'Employee added successfully', data: user! };
  },

  async update(id: string, data: Partial<User>): Promise<ApiResponse> {
    const { error } = await handleResponse(
      supabase.from('employees').update({
        ...data,
        updated_at: new Date().toISOString(),
      }).eq('id', id)
    );

    if (error) {
      return { success: false, message: error };
    }

    await auditApi.log('Employee Updated', `Updated employee: ${data.name}`);
    return { success: true, message: 'Employee updated successfully' };
  },

  async delete(id: string): Promise<ApiResponse> {
    const employee = await this.get(id);

    const { error } = await handleResponse(
      supabase.from('employees').delete().eq('id', id)
    );

    if (error) {
      return { success: false, message: error };
    }

    await auditApi.log('Employee Deleted', `Deleted employee: ${employee?.name}`);
    return { success: true, message: 'Employee deleted successfully' };
  },

  async updateBalance(id: string, type: string, value: number): Promise<ApiResponse> {
    const columnMap: Record<string, string> = {
      annual: 'leave_annual',
      sick: 'leave_sick',
      emergency: 'leave_emergency',
      maternity: 'leave_maternity',
      paternity: 'leave_paternity',
    };

    const column = columnMap[type];
    if (!column) {
      return { success: false, message: 'Invalid leave type' };
    }

    const { error } = await handleResponse(
      supabase.from('employees').update({ [column]: value }).eq('id', id)
    );

    if (error) {
      return { success: false, message: error };
    }

    await auditApi.log('Balance Updated', `Updated ${type} balance to ${value}`);
    return { success: true, message: 'Balance updated successfully' };
  },

  async getByDepartment(department: string): Promise<User[]> {
    const { data } = await handleResponse(
      supabase.from('employees').select('*').eq('department', department).eq('role', 'employee')
    );
    return data || [];
  },
};
