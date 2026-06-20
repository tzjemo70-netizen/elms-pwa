import { supabase, handleResponse } from '../lib/supabase';
import { authApi } from './auth';
import { auditApi } from './audit';
import type { LeaveRequest, ApiResponse } from '../types';

export const leavesApi = {
  async list(filters?: { status?: string; department?: string; employeeId?: string; search?: string }): Promise<LeaveRequest[]> {
    let query = supabase
      .from('leave_requests')
      .select(`
        *,
        employees!leave_requests_employee_id_fkey (name, department, email),
        approver:employees!leave_requests_approved_by_fkey (name)
      `);

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.employeeId) {
      query = query.eq('employee_id', filters.employeeId);
    }
    if (filters?.search) {
      query = query.ilike('employees.name', `%${filters.search}%`);
    }

    const { data } = await handleResponse(query.order('created_at', { ascending: false }));

    return (data || []).map((item: Record<string, unknown>) => ({
      ...item,
      employee: (item.employees as Record<string, unknown>)?.name as string,
      department: (item.employees as Record<string, unknown>)?.department as string,
      employee_email: (item.employees as Record<string, unknown>)?.email as string,
      approved_by_name: (item.approver as Record<string, unknown>)?.name as string,
    })) as LeaveRequest[];
  },

  async apply(data: {
    employeeId: string;
    leaveType: string;
    duration: string;
    startDate: string;
    endDate: string;
    days: number;
    reason: string;
    contactNumber?: string;
    emergencyContact?: string;
  }): Promise<ApiResponse> {
    const balanceColumn = `leave_${data.leaveType.toLowerCase()}`;
    const { data: emp } = await handleResponse<{ [key: string]: number }>(
      supabase.from('employees').select(balanceColumn).eq('id', data.employeeId).single()
    );

    if (emp && emp[balanceColumn] < data.days) {
      return { success: false, message: `Insufficient ${data.leaveType} leave balance` };
    }

    const { data: overlap } = await handleResponse(
      supabase.from('leave_requests')
        .select('id')
        .eq('employee_id', data.employeeId)
        .in('status', ['pending', 'approved'])
        .lte('start_date', data.endDate)
        .gte('end_date', data.startDate)
    );

    if (overlap && overlap.length > 0) {
      return { success: false, message: 'You already have a leave request overlapping these dates' };
    }

    const { error } = await handleResponse(
      supabase.from('leave_requests').insert({
        employee_id: data.employeeId,
        leave_type: data.leaveType,
        duration: data.duration,
        start_date: data.startDate,
        end_date: data.endDate,
        days: data.days,
        reason: data.reason,
        contact_number: data.contactNumber || null,
        emergency_contact: data.emergencyContact || null,
        submitted_date: new Date().toISOString().split('T')[0],
        status: 'pending',
      })
    );

    if (error) {
      return { success: false, message: error };
    }

    await auditApi.log('Leave Applied', `Applied for ${data.days} days ${data.leaveType} leave`);
    return { success: true, message: 'Leave request submitted successfully' };
  },

  async approve(id: string, days?: number): Promise<ApiResponse> {
    const { data: leave } = await handleResponse<LeaveRequest>(
      supabase.from('leave_requests').select('*').eq('id', id).single()
    );

    if (!leave) {
      return { success: false, message: 'Leave request not found' };
    }

    const session = authApi.getSession();
    const approvedDays = days || leave.days;

    const { error } = await handleResponse(
      supabase.from('leave_requests')
        .update({
          status: 'approved',
          days: approvedDays,
          approved_by: session?.userId,
          approved_at: new Date().toISOString(),
        })
        .eq('id', id)
    );

    if (error) {
      return { success: false, message: error };
    }

    const columnMap: Record<string, string> = {
      Annual: 'leave_annual',
      Sick: 'leave_sick',
      Emergency: 'leave_emergency',
      Maternity: 'leave_maternity',
      Paternity: 'leave_paternity',
    };
    const column = columnMap[leave.leave_type];

    await supabase.rpc('deduct_leave_balance', {
      emp_id: leave.employee_id,
      col_name: column,
      days_to_deduct: approvedDays,
    });

    await auditApi.log('Leave Approved', `Approved ${approvedDays} days leave`);
    return { success: true, message: 'Leave approved successfully' };
  },

  async reject(id: string, reason: string): Promise<ApiResponse> {
    const session = authApi.getSession();

    const { error } = await handleResponse(
      supabase.from('leave_requests')
        .update({
          status: 'rejected',
          reject_reason: reason,
          approved_by: session?.userId,
          approved_at: new Date().toISOString(),
        })
        .eq('id', id)
    );

    if (error) {
      return { success: false, message: error };
    }

    await auditApi.log('Leave Rejected', `Rejected leave: ${reason}`);
    return { success: true, message: 'Leave rejected successfully' };
  },

  async cancel(id: string): Promise<ApiResponse> {
    const { data: leave } = await handleResponse<LeaveRequest>(
      supabase.from('leave_requests').select('*').eq('id', id).single()
    );

    if (!leave) {
      return { success: false, message: 'Leave request not found' };
    }

    if (leave.status === 'approved') {
      const columnMap: Record<string, string> = {
        Annual: 'leave_annual',
        Sick: 'leave_sick',
        Emergency: 'leave_emergency',
        Maternity: 'leave_maternity',
        Paternity: 'leave_paternity',
      };
      const column = columnMap[leave.leave_type];

      const { data: emp } = await handleResponse<{ [key: string]: number }>(
        supabase.from('employees').select(column).eq('id', leave.employee_id).single()
      );

      if (emp) {
        await supabase.from('employees')
          .update({ [column]: (emp[column] || 0) + leave.days })
          .eq('id', leave.employee_id);
      }
    }

    const { error } = await handleResponse(
      supabase.from('leave_requests').update({ status: 'cancelled' }).eq('id', id)
    );

    if (error) {
      return { success: false, message: error };
    }

    await auditApi.log('Leave Cancelled', `Cancelled leave request`);
    return { success: true, message: 'Leave cancelled successfully' };
  },

  async assign(data: { employeeId: string; leaveType: string; startDate: string; endDate: string; days: number; reason?: string }): Promise<ApiResponse> {
    const session = authApi.getSession();

    const { error } = await handleResponse(
      supabase.from('leave_requests').insert({
        employee_id: data.employeeId,
        leave_type: data.leaveType,
        duration: 'Full Day',
        start_date: data.startDate,
        end_date: data.endDate,
        days: data.days,
        reason: data.reason || 'Assigned by HR',
        submitted_date: new Date().toISOString().split('T')[0],
        status: 'approved',
        approved_by: session?.userId,
        approved_at: new Date().toISOString(),
      })
    );

    if (error) {
      return { success: false, message: error };
    }

    const columnMap: Record<string, string> = {
      Annual: 'leave_annual',
      Sick: 'leave_sick',
      Emergency: 'leave_emergency',
      Maternity: 'leave_maternity',
      Paternity: 'leave_paternity',
    };
    const column = columnMap[data.leaveType];

    const { data: emp } = await handleResponse<{ [key: string]: number }>(
      supabase.from('employees').select(column).eq('id', data.employeeId).single()
    );

    if (emp) {
      await supabase.from('employees')
        .update({ [column]: Math.max(0, (emp[column] || 0) - data.days) })
        .eq('id', data.employeeId);
    }

    await auditApi.log('Leave Assigned', `Assigned ${data.days} days leave`);
    return { success: true, message: 'Leave assigned successfully' };
  },
};
