import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Search, Check, X, CalendarDays } from 'lucide-react';
import { leavesApi } from '../../api/leaves';
import { formatDate } from '../../utils/date';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import type { LeaveRequest } from '../../types';

export default function HODLeaves() {
  const { session } = useAuth();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [actionModal, setActionModal] = useState<{ open: boolean; leave: LeaveRequest | null; action: 'approve' | 'reject' | null }>({ open: false, leave: null, action: null });
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    loadLeaves();
  }, [filterStatus, session?.department]);

  const loadLeaves = async () => {
    setLoading(true);
    const data = await leavesApi.list({
      status: filterStatus || undefined,
      department: session?.department,
    });
    setLeaves(data);
    setLoading(false);
  };

  const handleAction = async () => {
    if (!actionModal.leave || !actionModal.action) return;

    if (actionModal.action === 'approve') {
      await leavesApi.approve(actionModal.leave.id);
    } else {
      await leavesApi.reject(actionModal.leave.id, rejectReason);
    }

    setActionModal({ open: false, leave: null, action: null });
    setRejectReason('');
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
      <h1 className="text-2xl font-bold text-gray-900">Team Leave Requests</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : leaves.length === 0 ? (
          <EmptyState icon={CalendarDays} title="No leave requests" description="Team leave requests will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Employee</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Type</th>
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
                      <p className="text-sm font-medium text-gray-900">{leave.employee}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${LEAVE_COLORS[leave.leave_type]}`}>
                        {leave.leave_type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600">
                        <p>{formatDate(leave.start_date)}</p>
                        <p className="text-xs text-gray-400">to {formatDate(leave.end_date)}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{leave.days}</td>
                    <td className="px-6 py-4"><StatusBadge status={leave.status} /></td>
                    <td className="px-6 py-4 text-right">
                      {leave.status === 'pending' && (
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => setActionModal({ open: true, leave, action: 'approve' })} className="p-2 hover:bg-emerald-50 rounded-lg text-emerald-600">
                            <Check size={16} />
                          </button>
                          <button onClick={() => setActionModal({ open: true, leave, action: 'reject' })} className="p-2 hover:bg-red-50 rounded-lg text-red-600">
                            <X size={16} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {actionModal.open && actionModal.action === 'reject' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setActionModal({ open: false, leave: null, action: null })} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reject Leave Request</h3>
            <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Enter reason for rejection..." rows={3} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none" />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setActionModal({ open: false, leave: null, action: null })} className="flex-1 py-2.5 px-4 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl">Cancel</button>
              <button onClick={handleAction} className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl">Reject</button>
            </div>
          </div>
        </div>
      )}

      {actionModal.open && actionModal.action === 'approve' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setActionModal({ open: false, leave: null, action: null })} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Approve Leave Request</h3>
            <p className="text-gray-600 mb-4">Approve {actionModal.leave?.days} days of {actionModal.leave?.leave_type?.toLowerCase()} leave for {actionModal.leave?.employee}?</p>
            <div className="flex gap-3">
              <button onClick={() => setActionModal({ open: false, leave: null, action: null })} className="flex-1 py-2.5 px-4 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl">Cancel</button>
              <button onClick={handleAction} className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#3F51B5] hover:opacity-90 rounded-xl">Approve</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
