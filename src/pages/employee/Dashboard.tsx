import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { CalendarDays, Clock, CheckCircle, TrendingUp } from 'lucide-react';
import { reportsApi } from '../../api/reports';
import StatsCard from '../../components/StatsCard';
import LeaveBalanceCard from '../../components/LeaveBalanceCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import type { LeaveRequest } from '../../types';
import { leavesApi } from '../../api/leaves';
import { formatDate } from '../../utils/date';
import StatusBadge from '../../components/StatusBadge';

export default function EmployeeDashboard() {
  const { user, session } = useAuth();
  const [loading, setLoading] = useState(true);
  const [recentLeaves, setRecentLeaves] = useState<LeaveRequest[]>([]);

  useEffect(() => {
    loadData();
  }, [session?.userId]);

  const loadData = async () => {
    setLoading(true);
    const leaves = await leavesApi.list({ employeeId: session?.userId });
    setRecentLeaves(leaves.slice(0, 5));
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  const balances = [
    { label: 'Annual Leave', used: 21 - (user?.leave_annual || 0), total: user?.leave_annual || 21, color: '#3b82f6' },
    { label: 'Sick Leave', used: 14 - (user?.leave_sick || 0), total: user?.leave_sick || 14, color: '#ef4444' },
    { label: 'Emergency', used: 5 - (user?.leave_emergency || 0), total: user?.leave_emergency || 5, color: '#f59e0b' },
    { label: 'Maternity', used: 90 - (user?.leave_maternity || 0), total: user?.leave_maternity || 90, color: '#ec4899' },
    { label: 'Paternity', used: 5 - (user?.leave_paternity || 0), total: user?.leave_paternity || 5, color: '#10b981' },
  ];

  const pendingLeaves = recentLeaves.filter(l => l.status === 'pending').length;

  const LEAVE_COLORS: Record<string, string> = {
    Annual: 'bg-blue-100 text-blue-700',
    Sick: 'bg-red-100 text-red-700',
    Emergency: 'bg-amber-100 text-amber-700',
    Maternity: 'bg-pink-100 text-pink-700',
    Paternity: 'bg-emerald-100 text-emerald-700',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name}</h1>
        <p className="text-sm text-gray-500 mt-1">{user?.position} - {user?.department}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard icon={CalendarDays} label="Pending Requests" value={pendingLeaves} color="#f59e0b" />
        <StatsCard icon={CheckCircle} label="Approved Leaves" value={recentLeaves.filter(l => l.status === 'approved').length} color="#10b981" />
        <StatsCard icon={TrendingUp} label="Total Requests" value={recentLeaves.length} color="#3b82f6" />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">My Leave Balances</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {balances.map(b => (
            <LeaveBalanceCard key={b.label} {...b} />
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Recent Leave Requests</h2>
        </div>

        {recentLeaves.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <CalendarDays size={40} className="text-gray-300 mb-3" />
            <p className="text-gray-500">No leave requests yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentLeaves.map(leave => (
              <div key={leave.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${LEAVE_COLORS[leave.leave_type]}`}>
                    {leave.leave_type}
                  </span>
                  <div>
                    <p className="text-sm text-gray-900">{formatDate(leave.start_date)} - {formatDate(leave.end_date)}</p>
                    <p className="text-xs text-gray-500">{leave.days} day{leave.days !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <StatusBadge status={leave.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
