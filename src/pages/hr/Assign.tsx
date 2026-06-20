import { useState, useEffect } from 'react';
import { employeesApi } from '../../api/employees';
import { leavesApi } from '../../api/leaves';
import { DEPARTMENTS, LEAVE_TYPES, DURATION_TYPES } from '../../utils/constants';
import { calculateDays, getTodayString, formatDate } from '../../utils/date';
import LoadingSpinner from '../../components/LoadingSpinner';

interface Employee {
  id: string;
  name: string;
  department: string;
  leave_annual: number;
  leave_sick: number;
  leave_emergency: number;
  leave_maternity: number;
  leave_paternity: number;
}

export default function HRAssign() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    employeeId: '',
    leaveType: 'Annual',
    startDate: getTodayString(),
    endDate: getTodayString(),
    reason: '',
  });

  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  useEffect(() => {
    employeesApi.list().then(data => {
      setEmployees(data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (form.employeeId) {
      const emp = employees.find(e => e.id === form.employeeId);
      setSelectedEmployee(emp || null);
    } else {
      setSelectedEmployee(null);
    }
  }, [form.employeeId, employees]);

  const getBalance = () => {
    if (!selectedEmployee || !form.leaveType) return 0;
    const key = `leave_${form.leaveType.toLowerCase()}` as keyof Employee;
    return selectedEmployee[key] as number;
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

    setSubmitting(true);
    const result = await leavesApi.assign({
      employeeId: form.employeeId,
      leaveType: form.leaveType,
      startDate: form.startDate,
      endDate: form.endDate,
      days,
      reason: form.reason,
    });

    if (result.success) {
      setSuccess('Leave assigned successfully!');
      setForm({
        employeeId: '',
        leaveType: 'Annual',
        startDate: getTodayString(),
        endDate: getTodayString(),
        reason: '',
      });
    } else {
      setError(result.message || 'Failed to assign leave');
    }

    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Assign Leave</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}
        {success && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl px-4 py-3 mb-4">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
            <select value={form.employeeId} onChange={e => setForm({ ...form, employeeId: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
              <option value="">Select employee</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name} - {emp.department}</option>
              ))}
            </select>
          </div>

          {selectedEmployee && (
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Current Leave Balances:</p>
              <div className="grid grid-cols-5 gap-2 text-center">
                <div className="bg-white rounded-lg p-2">
                  <p className="text-lg font-bold text-blue-600">{selectedEmployee.leave_annual}</p>
                  <p className="text-xs text-gray-500">Annual</p>
                </div>
                <div className="bg-white rounded-lg p-2">
                  <p className="text-lg font-bold text-red-600">{selectedEmployee.leave_sick}</p>
                  <p className="text-xs text-gray-500">Sick</p>
                </div>
                <div className="bg-white rounded-lg p-2">
                  <p className="text-lg font-bold text-amber-600">{selectedEmployee.leave_emergency}</p>
                  <p className="text-xs text-gray-500">Emergency</p>
                </div>
                <div className="bg-white rounded-lg p-2">
                  <p className="text-lg font-bold text-pink-600">{selectedEmployee.leave_maternity}</p>
                  <p className="text-xs text-gray-500">Maternity</p>
                </div>
                <div className="bg-white rounded-lg p-2">
                  <p className="text-lg font-bold text-emerald-600">{selectedEmployee.leave_paternity}</p>
                  <p className="text-xs text-gray-500">Paternity</p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
              <select value={form.leaveType} onChange={e => setForm({ ...form, leaveType: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} required min={getTodayString()} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} required min={form.startDate} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
            </div>
          </div>

          <div className="bg-blue-50 rounded-xl p-4">
            <p className="text-sm text-blue-700">Calculated Duration: <span className="font-semibold">{days} day{days !== 1 ? 's' : ''}</span></p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
            <textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} rows={3} placeholder="Enter reason for assigning leave..." className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none resize-none" />
          </div>

          <button type="submit" disabled={submitting || !form.employeeId} className="w-full py-3 px-4 bg-[#3F51B5] text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed">
            {submitting ? 'Assigning...' : 'Assign Leave'}
          </button>
        </form>
      </div>
    </div>
  );
}
