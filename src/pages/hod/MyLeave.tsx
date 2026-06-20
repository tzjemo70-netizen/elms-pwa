import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { CalendarDays, Plus, Clock } from 'lucide-react';
import { leavesApi } from '../../api/leaves';
import { formatDate } from '../../utils/date';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import LeaveBalanceCard from '../../components/LeaveBalanceCard';
import { LEAVE_TYPES, DURATION_TYPES } from '../../utils/constants';
import { calculateDays, getTodayString } from '../../utils/date';
import type { User, LeaveRequest } from '../../types';

export default function HODMyLeave() {
  const { user, session } = useAuth();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);

  useEffect(() => {
    if (session?.userId) {
      loadLeaves();
    }
  }, [session?.userId]);

  const loadLeaves = async () => {
    setLoading(true);
    const data = await leavesApi.list({ employeeId: session?.userId });
    setLeaves(data);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const balances = [
    { label: 'Annual', used: 21 - (user?.leave_annual || 0), total: 21, color: '#3b82f6' },
    { label: 'Sick', used: 14 - (user?.leave_sick || 0), total: 14, color: '#ef4444' },
    { label: 'Emergency', used: 5 - (user?.leave_emergency || 0), total: 5, color: '#f59e0b' },
  ];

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
        <h1 className="text-2xl font-bold text-gray-900">My Leave</h1>
        <button onClick={() => setShowApplyModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-[#3F51B5] text-white text-sm font-semibold rounded-xl hover:opacity-90">
          <Plus size={18} />
          Apply Leave
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {balances.map(b => (
          <LeaveBalanceCard key={b.label} {...b} />
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Leave History</h2>
        </div>

        {leaves.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Clock size={40} className="text-gray-300 mb-3" />
            <p className="text-gray-500">No leave history</p>
          </div>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showApplyModal && <ApplyLeaveModal onClose={() => { setShowApplyModal(false); loadLeaves(); }} />}
    </div>
  );
}

function ApplyLeaveModal({ onClose }: { onClose: () => void }) {
  const { session } = useAuth();
  const [form, setForm] = useState({
    leaveType: 'Annual',
    duration: 'Full Day',
    startDate: getTodayString(),
    endDate: getTodayString(),
    reason: '',
    contactNumber: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const days = calculateDays(form.startDate, form.endDate);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await leavesApi.apply({
      employeeId: session?.userId || '',
      leaveType: form.leaveType,
      duration: form.duration,
      startDate: form.startDate,
      endDate: form.endDate,
      days,
      reason: form.reason,
      contactNumber: form.contactNumber,
    });

    if (result.success) {
      onClose();
    } else {
      setError(result.message || 'Failed to apply leave');
    }

    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Apply for Leave</h3>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
            <select value={form.leaveType} onChange={e => setForm({ ...form, leaveType: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm">
              {LEAVE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
            <select value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm">
              {DURATION_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} required min={form.startDate} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm" />
            </div>
          </div>

          <div className="bg-blue-50 rounded-xl p-3">
            <p className="text-sm text-blue-700">Duration: <span className="font-semibold">{days} day{days !== 1 ? 's' : ''}</span></p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
            <textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} rows={3} required placeholder="Enter reason for leave..." className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm resize-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
            <input type="tel" value={form.contactNumber} onChange={e => setForm({ ...form, contactNumber: e.target.value })} placeholder="Optional" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm" />
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 px-4 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#3F51B5] hover:opacity-90 rounded-xl disabled:opacity-50">{loading ? 'Submitting...' : 'Apply'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
