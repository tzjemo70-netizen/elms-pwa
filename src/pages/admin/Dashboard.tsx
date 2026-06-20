import { useEffect, useState } from 'react';
import { Users, UserCheck, CalendarDays, FileText, Clock, TrendingUp } from 'lucide-react';
import { reportsApi } from '../../api/reports';
import StatsCard from '../../components/StatsCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import type { DashboardStats } from '../../types';

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi.getStats().then(data => {
      setStats(data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={Users} label="Total Employees" value={stats?.totalEmployees || 0} color="#3F51B5" />
        <StatsCard icon={UserCheck} label="Active Employees" value={stats?.activeEmployees || 0} color="#10b981" />
        <StatsCard icon={CalendarDays} label="Pending Leaves" value={stats?.pendingLeaves || 0} color="#f59e0b" />
        <StatsCard icon={Clock} label="On Leave Today" value={stats?.onLeaveToday || 0} color="#8b5cf6" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Leave Overview</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-blue-600">{stats?.approvedLeaves || 0}</p>
              <p className="text-sm text-gray-500 mt-1">Approved Leaves</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-amber-600">{stats?.pendingLeaves || 0}</p>
              <p className="text-sm text-gray-500 mt-1">Pending Leaves</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-emerald-600">{stats?.totalLeaveDays || 0}</p>
              <p className="text-sm text-gray-500 mt-1">Total Days Taken</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-red-600">{stats?.pendingExits || 0}</p>
              <p className="text-sm text-gray-500 mt-1">Pending Exits</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Leave by Type</h2>
          <div className="space-y-3">
            {(stats?.leaveByType || []).map(item => (
              <div key={item.leave_type} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{item.leave_type}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900">{item.count}</span>
                  <span className="text-xs text-gray-400">({item.total_days} days)</span>
                </div>
              </div>
            ))}
            {(!stats?.leaveByType || stats.leaveByType.length === 0) && (
              <p className="text-sm text-gray-400 text-center py-4">No data available</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Department Distribution</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {(stats?.deptDistribution || []).map(dept => (
            <div key={dept.department} className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-gray-900">{dept.count}</p>
              <p className="text-xs text-gray-500 mt-1 truncate" title={dept.department}>{dept.department}</p>
            </div>
          ))}
          {(!stats?.deptDistribution || stats.deptDistribution.length === 0) && (
            <p className="text-sm text-gray-400 col-span-full text-center py-4">No data available</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center gap-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-xl text-left transition-colors">
              <Users size={20} className="text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">Manage</p>
                <p className="text-xs text-gray-500">Employees</p>
              </div>
            </button>
            <button className="flex items-center gap-3 p-4 bg-amber-50 hover:bg-amber-100 rounded-xl text-left transition-colors">
              <CalendarDays size={20} className="text-amber-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">Review</p>
                <p className="text-xs text-gray-500">Leave Requests</p>
              </div>
            </button>
            <button className="flex items-center gap-3 p-4 bg-emerald-50 hover:bg-emerald-100 rounded-xl text-left transition-colors">
              <TrendingUp size={20} className="text-emerald-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">View</p>
                <p className="text-xs text-gray-500">Reports</p>
              </div>
            </button>
            <button className="flex items-center gap-3 p-4 bg-red-50 hover:bg-red-100 rounded-xl text-left transition-colors">
              <FileText size={20} className="text-red-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">Process</p>
                <p className="text-xs text-gray-500">Exits</p>
              </div>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">System Status</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <span className="text-sm text-gray-600">Suspended Accounts</span>
              <span className="text-sm font-semibold text-amber-600">{stats?.suspendedEmployees || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <span className="text-sm text-gray-600">New This Month</span>
              <span className="text-sm font-semibold text-emerald-600">{stats?.newEmployeesThisMonth || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
