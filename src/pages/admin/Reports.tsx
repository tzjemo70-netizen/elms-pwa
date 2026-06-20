import { useEffect, useState } from 'react';
import { BarChart3, Download, FileText } from 'lucide-react';
import { reportsApi } from '../../api/reports';
import type { DashboardStats } from '../../types';
import StatsCard from '../../components/StatsCard';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminReports() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const data = await reportsApi.getStats();
    setStats(data);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" text="Loading reports..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition-colors">
          <Download size={18} />
          Export All
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={FileText} label="Total Leaves" value={stats?.approvedLeaves || 0} color="#3F51B5" />
        <StatsCard icon={BarChart3} label="Total Days" value={stats?.totalLeaveDays || 0} color="#10b981" />
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="text-sm text-gray-500 mb-1">Pending</div>
          <div className="text-2xl font-bold text-amber-600">{stats?.pendingLeaves || 0}</div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="text-sm text-gray-500 mb-1">On Leave Today</div>
          <div className="text-2xl font-bold text-blue-600">{stats?.onLeaveToday || 0}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Leave by Type</h2>
          <div className="space-y-4">
            {(stats?.leaveByType || []).map(item => {
              const colors: Record<string, string> = {
                Annual: 'bg-blue-500',
                Sick: 'bg-red-500',
                Emergency: 'bg-amber-500',
                Maternity: 'bg-pink-500',
                Paternity: 'bg-emerald-500',
              };
              const maxDays = Math.max(...(stats?.leaveByType?.map(t => t.total_days) || [1]));
              const width = maxDays > 0 ? (item.total_days / maxDays) * 100 : 0;

              return (
                <div key={item.leave_type}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600">{item.leave_type}</span>
                    <span className="font-medium text-gray-900">{item.total_days} days ({item.count})</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${colors[item.leave_type] || 'bg-gray-500'}`} style={{ width: `${width}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Department Distribution</h2>
          <div className="space-y-3">
            {(stats?.deptDistribution || []).map((dept, index) => {
              const maxCount = Math.max(...(stats?.deptDistribution?.map(d => d.count) || [1]));
              const width = maxCount > 0 ? (dept.count / maxCount) * 100 : 0;
              const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500', 'bg-pink-500', 'bg-cyan-500'];

              return (
                <div key={dept.department}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600">{dept.department}</span>
                    <span className="font-medium text-gray-900">{dept.count} employees</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${colors[index % colors.length]}`} style={{ width: `${width}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
