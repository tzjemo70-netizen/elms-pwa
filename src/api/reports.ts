import { supabase, handleResponse } from '../lib/supabase';
import { authApi } from './auth';
import type { DashboardStats } from '../types';

export const reportsApi = {
  async getStats(): Promise<DashboardStats> {
    const session = authApi.getSession();
    const role = session?.role || 'employee';
    const userId = session?.userId;
    let hodDepartment = '';

    if (role === 'hod') {
      const { data: emp } = await handleResponse<{ department: string }>(
        supabase.from('employees').select('department').eq('id', userId).single()
      );
      hodDepartment = emp?.department || '';
    }

    const { data: totalEmployees } = await handleResponse<{ count: number }[]>(
      supabase.from('employees').select('id', { count: 'exact', head: false }).neq('role', 'admin')
    );

    const { data: activeEmployees } = await handleResponse<{ count: number }[]>(
      supabase.from('employees').select('id', { count: 'exact', head: false }).eq('status', 'active').neq('role', 'admin')
    );

    const { data: suspendedEmployees } = await handleResponse<{ count: number }[]>(
      supabase.from('employees').select('id', { count: 'exact', head: false }).eq('status', 'suspended')
    );

    let pendingLeavesQuery = supabase.from('leave_requests').select('id', { count: 'exact', head: false }).eq('status', 'pending');
    if (role === 'hod') {
      const { data: teamIds } = await handleResponse<{ id: string }[]>(
        supabase.from('employees').select('id').eq('department', hodDepartment)
      );
      if (teamIds && teamIds.length > 0) {
        pendingLeavesQuery = pendingLeavesQuery.in('employee_id', teamIds.map(t => t.id));
      }
    } else if (role === 'employee') {
      pendingLeavesQuery = pendingLeavesQuery.eq('employee_id', userId);
    }
    const { data: pendingLeaves } = await handleResponse<{ count: number }[]>(pendingLeavesQuery);

    const { data: approvedLeaves } = await handleResponse<{ count: number }[]>(
      supabase.from('leave_requests').select('id', { count: 'exact', head: false }).eq('status', 'approved')
    );

    const { data: totalLeaveDays } = await handleResponse<{ sum: number }[]>(
      supabase.from('leave_requests').select('days').eq('status', 'approved')
    );

    const { data: pendingExits } = await handleResponse<{ count: number }[]>(
      supabase.from('exit_requests').select('id', { count: 'exact', head: false }).eq('status', 'pending')
    );

    const today = new Date().toISOString().split('T')[0];
    const { data: onLeaveToday } = await handleResponse<{ count: number }[]>(
      supabase.from('leave_requests').select('id', { count: 'exact', head: false })
        .eq('status', 'approved')
        .lte('start_date', today)
        .gte('end_date', today)
    );

    let deptDistribution: { department: string; count: number }[] = [];
    if (role === 'admin' || role === 'hr') {
      const { data } = await handleResponse<{ department: string; count: number }[]>(
        supabase.from('employees').select('department')
      );
      if (data) {
        const counts: Record<string, number> = {};
        data.forEach(e => {
          counts[e.department] = (counts[e.department] || 0) + 1;
        });
        deptDistribution = Object.entries(counts).map(([department, count]) => ({ department, count }));
      }
    }

    const { data: leaveByType } = await handleResponse<{ leave_type: string; count: number; total_days: number }[]>(
      supabase.from('leave_requests').select('leave_type, days').eq('status', 'approved')
    );

    let leaveByTypeStats: { leave_type: string; count: number; total_days: number }[] = [];
    if (leaveByType) {
      const typeStats: Record<string, { count: number; total_days: number }> = {};
      leaveByType.forEach(l => {
        if (!typeStats[l.leave_type]) {
          typeStats[l.leave_type] = { count: 0, total_days: 0 };
        }
        typeStats[l.leave_type].count++;
        typeStats[l.leave_type].total_days += Number(l.days) || 0;
      });
      leaveByTypeStats = Object.entries(typeStats).map(([leave_type, stats]) => ({
        leave_type,
        ...stats,
      }));
    }

    let teamMembers = 0;
    if (role === 'hod') {
      const { data: team } = await handleResponse<{ count: number }[]>(
        supabase.from('employees').select('id', { count: 'exact', head: false }).eq('department', hodDepartment).eq('role', 'employee')
      );
      teamMembers = team?.length || 0;
    }

    return {
      totalEmployees: totalEmployees?.length || 0,
      activeEmployees: activeEmployees?.length || 0,
      suspendedEmployees: suspendedEmployees?.length || 0,
      pendingLeaves: pendingLeaves?.length || 0,
      approvedLeaves: approvedLeaves?.length || 0,
      totalLeaveDays: totalLeaveDays?.reduce((sum, d) => sum + (d.days || 0), 0) || 0,
      pendingExits: pendingExits?.length || 0,
      onLeaveToday: onLeaveToday?.length || 0,
      deptDistribution,
      leaveTrend: [],
      leaveByType: leaveByTypeStats,
      teamMembers,
      hodDepartment,
    };
  },
};
