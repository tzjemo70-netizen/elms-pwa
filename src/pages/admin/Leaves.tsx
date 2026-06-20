import { useEffect, useState } from 'react';
import { Search, Check, X, Eye, CalendarDays } from 'lucide-react';
import { leavesApi } from '../../api/leaves';
import { DEPARTMENTS } from '../../utils/constants';
import { formatDate, calculateDays } from '../../utils/date';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import type { LeaveRequest } from '../../types';

export default function AdminLeaves() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [actionModal, setActionModal] = useState<{ open: boolean; leave: LeaveRequest | null; action: 'approve' | 'reject' | null }>({ open: false, leave: null, action: null });
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    loadLeaves();
  }, [search, filterStatus, filterDept]);

  const loadLeaves = async () => {
    setLoading(true);
    const data = await leavesApi.list({
      search,
      status: filterStatus || undefined,
      department: filterDept || undefined,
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Leave Requests</h1>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by employee name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
            />
          </div>
          <div className="flex gap-2">
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
              <option value="">All Departments</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : leaves.length === 0 ? (
          <EmptyState icon={CalendarDays} title="No leave requests" description="Leave requests will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Employee</th>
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
                      <div>
                        <p className="text-sm font-medium text-gray-900">{leave.employee}</p>
                        <p className="text-xs text-gray-500">{leave.department}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${LEAVE_COLORS[leave.leave_type]}`}>
                        {leave.leave_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{leave.duration}</td>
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
                          <button onClick={() => setActionModal({ open: true, leave, action: 'approve' })} className="p-2 hover:bg-emerald-50 rounded-lg text-emerald-600 hover:text-emerald-700" title="Approve">
                            <Check size={16} />
                          </button>
                          <button onClick={() => setActionModal({ open: true, leave, action: 'reject' })} className="p-2 hover:bg-red-50 rounded-lg text-red-600 hover:text-red-700" title="Reject">
                            <X size={16} />
                          </button>
                        </div>
                      )}
                      {leave.status !== 'pending' && (
                        <span className="text-xs text-gray-400">
                          {leave.approved_by_name && `by ${leave.approved_by_name}`}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={actionModal.open && actionModal.action === 'approve'}
        title="Approve Leave Request"
        message={`Approve ${actionModal.leave?.days} days of ${actionModal.leave?.leave_type?.toLowerCase()} leave for ${actionModal.leave?.employee}?`}
        confirmLabel="Approve"
        onConfirm={handleAction}
        onCancel={() => setActionModal({ open: false, leave: null, action: null })}
        variant="info"
      />

      {actionModal.open && actionModal.action === 'reject' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setActionModal({ open: false, leave: null, action: null })} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reject Leave Request</h3>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="Enter reason for rejection..."
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none resize-none"
            />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setActionModal({ open: false, leave: null, action: null })} className="flex-1 py-2.5 px-4 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl">Cancel</button>
              <button onClick={handleAction} className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl">Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
