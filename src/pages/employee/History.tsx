import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { leavesApi } from '../../api/leaves';
import { formatDate } from '../../utils/date';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { Clock, X } from 'lucide-react';
import type { LeaveRequest } from '../../types';

export default function EmployeeHistory() {
  const { session } = useAuth();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (session?.userId) {
      loadLeaves();
    }
  }, [session?.userId, filter]);

  const loadLeaves = async () => {
    setLoading(true);
    const data = await leavesApi.list({
      employeeId: session?.userId,
      status: filter || undefined,
    });
    setLeaves(data);
    setLoading(false);
  };

  const handleCancel = async (id: string) => {
    await leavesApi.cancel(id);
    loadLeaves();
  };

  const LEAVE_COLORS: Record<string, string> = {
    Annual: 'bg-blue-100 text-blue-700',
    Sick: 'bg-red-100 text-red-700',
    Emergency: 'bg-amber-100 text-amber-700',
    Maternity: 'bg-pink-100 text-pink-700',
    Paternity: 'bg-emerald-100 text-emerald-700',
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Leave History</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <select value={filter} onChange={e => setFilter(e.target.value)} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : leaves.length === 0 ? (
          <EmptyState icon={Clock} title="No leave history" description="Your leave requests will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Type</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Duration</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Dates</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Days</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Status</th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {leaves.map(leave => (
                  <tr key={leave.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${LEAVE_COLORS[leave.leave_type]}`}>
                        {leave.leave_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{leave.duration}</td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600">
                        <p>{formatDate(leave.start_date)} - {formatDate(leave.end_date)}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{leave.days}</td>
                    <td className="px-6 py-4"><StatusBadge status={leave.status} /></td>
                    <td className="px-6 py-4 text-right">
                      {(leave.status === 'pending' || leave.status === 'approved') && (
                        <button onClick={() => handleCancel(leave.id)} className="p-2 hover:bg-red-50 rounded-lg text-red-600" title="Cancel">
                          <X size={16} />
                        </button>
                      )}
                      {leave.reject_reason && (
                        <span className="text-xs text-red-600 block mt-1">{leave.reject_reason}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
