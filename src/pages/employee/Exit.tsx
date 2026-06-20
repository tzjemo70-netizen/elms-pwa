import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { exitsApi } from '../../api/exits';
import { EXIT_TYPES } from '../../utils/constants';
import { formatDate, getTodayString } from '../../utils/date';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { FileText, AlertCircle } from 'lucide-react';
import type { ExitRequest } from '../../types';

export default function EmployeeExit() {
  const { user, session } = useAuth();
  const [exits, setExits] = useState<ExitRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    exitType: 'Resignation',
    exitDate: getTodayString(),
    reason: '',
    handoverNotes: '',
  });

  useEffect(() => {
    if (session?.userId) {
      loadExits();
    }
  }, [session?.userId]);

  const loadExits = async () => {
    setLoading(true);
    const data = await exitsApi.list();
    const myExits = data.filter(e => e.employee_id === session?.userId);
    setExits(myExits);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const result = await exitsApi.submit({
      employeeId: session?.userId || '',
      exitType: form.exitType,
      exitDate: form.exitDate,
      reason: form.reason,
      handoverNotes: form.handoverNotes,
    });

    if (result.success) {
      setShowForm(false);
      setForm({
        exitType: 'Resignation',
        exitDate: getTodayString(),
        reason: '',
        handoverNotes: '',
      });
      loadExits();
    } else {
      setError(result.message || 'Failed to submit exit request');
    }

    setSubmitting(false);
  };

  const hasPending = exits.some(e => e.status === 'pending');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Exit Request</h1>
        {!hasPending && (
          <button onClick={() => setShowForm(true)} className="px-4 py-2.5 bg-[#3F51B5] text-white text-sm font-semibold rounded-xl hover:opacity-90">
            Submit Exit Request
          </button>
        )}
      </div>

      {hasPending && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle size={20} className="text-amber-600" />
          <p className="text-sm text-amber-700">You already have a pending exit request. You cannot submit another one.</p>
        </div>
      )}

      {exits.length === 0 ? (
        <EmptyState icon={FileText} title="No exit requests" description="Submit an exit request when you're ready to leave." />
      ) : (
        <div className="space-y-4">
          {exits.map(exit => (
            <div key={exit.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="inline-flex px-2.5 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
                    {exit.exit_type}
                  </span>
                  <p className="text-sm text-gray-500 mt-1">Exit Date: {formatDate(exit.exit_date)}</p>
                </div>
                <StatusBadge status={exit.status} />
              </div>
              <p className="text-sm text-gray-700 mb-2">{exit.reason}</p>
              {exit.handover_notes && (
                <p className="text-xs text-gray-500">Notes: {exit.handover_notes}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Submit Exit Request</h3>

            {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Exit Type</label>
                <select value={form.exitType} onChange={e => setForm({ ...form, exitType: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm">
                  {EXIT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Exit Date</label>
                <input type="date" value={form.exitDate} onChange={e => setForm({ ...form, exitDate: e.target.value })} required min={getTodayString()} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} rows={3} required placeholder="Enter reason for exit..." className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm resize-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Handover Notes</label>
                <textarea value={form.handoverNotes} onChange={e => setForm({ ...form, handoverNotes: e.target.value })} rows={2} placeholder="Optional handover notes..." className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm resize-none" />
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-xs text-amber-700">This action will notify HR and your department head.</p>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2.5 px-4 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#3F51B5] hover:opacity-90 rounded-xl disabled:opacity-50">{submitting ? 'Submitting...' : 'Submit'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
