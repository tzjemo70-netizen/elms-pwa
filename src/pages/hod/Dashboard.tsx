import { useEffect, useState } from 'react';
import { Users, CalendarDays, Clock, UserCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { reportsApi } from '../../api/reports';
import StatsCard from '../../components/StatsCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import type { DashboardStats } from '../../types';

export default function HODDashboard() {
  const { session } = useAuth();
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
          <h1 className="text-2xl font-bold text-gray-900">HOD Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Department: {session?.department}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={Users} label="Team Members" value={stats?.teamMembers || 0} color="#3F51B5" />
        <StatsCard icon={CalendarDays} label="Pending Leaves" value={stats?.pendingLeaves || 0} color="#f59e0b" />
        <StatsCard icon={Clock} label="On Leave Today" value={stats?.onLeaveToday || 0} color="#8b5cf6" />
        <StatsCard icon={UserCheck} label="Total Leave Days" value={stats?.totalLeaveDays || 0} color="#10b981" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Team Leave Statistics</h2>
          <div className="space-y-4">
            {(stats?.leaveByType || []).map(item => (
              <div key={item.leave_type} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{item.leave_type}</span>
                <span className="text-sm font-medium text-gray-900">{item.total_days} days</span>
              </div>
            ))}
            {(!stats?.leaveByType || stats.leaveByType.length === 0) && (
              <p className="text-sm text-gray-400 text-center py-4">No leave data</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center gap-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-xl text-left transition-colors">
              <CalendarDays size={20} className="text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">Review</p>
                <p className="text-xs text-gray-500">Leave Requests</p>
              </div>
            </button>
            <button className="flex items-center gap-3 p-4 bg-emerald-50 hover:bg-emerald-100 rounded-xl text-left transition-colors">
              <Users size={20} className="text-emerald-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">View</p>
                <p className="text-xs text-gray-500">Team</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
