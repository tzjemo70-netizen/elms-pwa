import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { leavesApi } from '../../api/leaves';
import { LEAVE_TYPES, DURATION_TYPES } from '../../utils/constants';
import { calculateDays, getTodayString } from '../../utils/date';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function EmployeeApplyLeave() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    leaveType: 'Annual',
    duration: 'Full Day',
    startDate: getTodayString(),
    endDate: getTodayString(),
    reason: '',
    contactNumber: '',
    emergencyContact: '',
  });

  const getBalance = () => {
    if (!user || !form.leaveType) return 0;
    const key = `leave_${form.leaveType.toLowerCase()}` as keyof typeof user;
    return user[key] as number;
  };

  const days = calculateDays(form.startDate, form.endDate);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (days > getBalance()) {
      setError(`Insufficient ${form.leaveType} leave balance (${getBalance()} days available)`);
      return;
    }

    setLoading(true);
    const result = await leavesApi.apply({
      employeeId: user?.id || '',
      leaveType: form.leaveType,
      duration: form.duration,
      startDate: form.startDate,
      endDate: form.endDate,
      days,
      reason: form.reason,
      contactNumber: form.contactNumber,
      emergencyContact: form.emergencyContact,
    });

    if (result.success) {
      setSuccess('Leave request submitted successfully!');
      setForm({
        leaveType: 'Annual',
        duration: 'Full Day',
        startDate: getTodayString(),
        endDate: getTodayString(),
        reason: '',
        contactNumber: '',
        emergencyContact: '',
      });
    } else {
      setError(result.message || 'Failed to submit leave request');
    }

    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Apply for Leave</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-5 gap-2 mb-6">
          <div className="bg-blue-50 rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-blue-600">{user?.leave_annual || 0}</p>
            <p className="text-xs text-gray-500">Annual</p>
          </div>
          <div className="bg-red-50 rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-red-600">{user?.leave_sick || 0}</p>
            <p className="text-xs text-gray-500">Sick</p>
          </div>
          <div className="bg-amber-50 rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-amber-600">{user?.leave_emergency || 0}</p>
            <p className="text-xs text-gray-500">Emergency</p>
          </div>
          <div className="bg-pink-50 rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-pink-600">{user?.leave_maternity || 0}</p>
            <p className="text-xs text-gray-500">Maternity</p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-emerald-600">{user?.leave_paternity || 0}</p>
            <p className="text-xs text-gray-500">Paternity</p>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}
        {success && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl px-4 py-3 mb-4">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
              <select value={form.leaveType} onChange={e => setForm({ ...form, leaveType: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm">
                {LEAVE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Available Balance</label>
              <div className="px-4 py-2.5 bg-gray-50 rounded-xl text-sm font-medium text-gray-900">
                {getBalance()} days
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
            <select value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm">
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

          <div className="bg-blue-50 rounded-xl p-4">
            <p className="text-sm text-blue-700">Calculated Duration: <span className="font-semibold">{days} day{days !== 1 ? 's' : ''}</span></p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
            <textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} rows={3} required placeholder="Enter reason for leave..." className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm resize-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
              <input type="tel" value={form.contactNumber} onChange={e => setForm({ ...form, contactNumber: e.target.value })} placeholder="Optional" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact</label>
              <input type="tel" value={form.emergencyContact} onChange={e => setForm({ ...form, emergencyContact: e.target.value })} placeholder="Optional" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full py-3 px-4 bg-[#3F51B5] text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50">
            {loading ? 'Submitting...' : 'Submit Leave Request'}
          </button>
        </form>
      </div>
    </div>
  );
}
