import { useEffect, useState } from 'react';
import { Users, CalendarDays, Clock, CheckCircle, XCircle } from 'lucide-react';
import { reportsApi } from '../../api/reports';
import StatsCard from '../../components/StatsCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import type { DashboardStats } from '../../types';

export default function HRDashboard() {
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
        <div>
          <h1 className="text-2xl font-bold text-gray-900">HR Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Welcome back! Here's what's happening today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={Users} label="Total Employees" value={stats?.totalEmployees || 0} color="#3F51B5" />
        <StatsCard icon={CalendarDays} label="Pending Leaves" value={stats?.pendingLeaves || 0} color="#f59e0b" />
        <StatsCard icon={Clock} label="On Leave Today" value={stats?.onLeaveToday || 0} color="#8b5cf6" />
        <StatsCard icon={CheckCircle} label="Approved Leaves" value={stats?.approvedLeaves || 0} color="#10b981" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Leave Statistics</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-amber-50 rounded-xl p-4">
              <Clock size={24} className="text-amber-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">{stats?.pendingLeaves || 0}</p>
              <p className="text-sm text-gray-500">Pending</p>
            </div>
            <div className="bg-emerald-50 rounded-xl p-4">
              <CheckCircle size={24} className="text-emerald-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">{stats?.approvedLeaves || 0}</p>
              <p className="text-sm text-gray-500">Approved</p>
            </div>
            <div className="bg-red-50 rounded-xl p-4">
              <XCircle size={24} className="text-red-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">{stats?.totalLeaveDays || 0}</p>
              <p className="text-sm text-gray-500">Total Days</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-4">
              <Users size={24} className="text-blue-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">{stats?.onLeaveToday || 0}</p>
              <p className="text-sm text-gray-500">On Leave Today</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Employee Distribution</h2>
          <div className="space-y-3">
            {stats?.deptDistribution?.slice(0, 5).map(dept => (
              <div key={dept.department} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{dept.department}</span>
                <span className="text-sm font-medium text-gray-900">{dept.count} employees</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
