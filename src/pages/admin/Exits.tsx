import { useEffect, useState } from 'react';
import { Search, Check, X, FileText } from 'lucide-react';
import { exitsApi } from '../../api/exits';
import { formatDate } from '../../utils/date';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import type { ExitRequest } from '../../types';

export default function AdminExits() {
  const [exits, setExits] = useState<ExitRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [actionConfirm, setActionConfirm] = useState<{ open: boolean; exit: ExitRequest | null; action: 'approve' | 'reject' | null }>({ open: false, exit: null, action: null });

  useEffect(() => {
    loadExits();
  }, [filterStatus]);

  const loadExits = async () => {
    setLoading(true);
    const data = await exitsApi.list({ status: filterStatus || undefined });
    setExits(data);
    setLoading(false);
  };

  const handleAction = async () => {
    if (!actionConfirm.exit || !actionConfirm.action) return;

    await exitsApi.updateStatus(actionConfirm.exit.id, actionConfirm.action);
    setActionConfirm({ open: false, exit: null, action: null });
    loadExits();
  };

  const EXIT_TYPE_COLORS: Record<string, string> = {
    Resignation: 'bg-amber-100 text-amber-700',
    Retirement: 'bg-blue-100 text-blue-700',
    Termination: 'bg-red-100 text-red-700',
    Transfer: 'bg-purple-100 text-purple-700',
    Other: 'bg-gray-100 text-gray-700',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Exit Requests</h1>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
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
        ) : exits.length === 0 ? (
          <EmptyState icon={FileText} title="No exit requests" description="Exit requests will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Employee</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Exit Type</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Exit Date</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Reason</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Status</th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {exits.map(exit => (
                  <tr key={exit.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{exit.employee}</p>
                        <p className="text-xs text-gray-500">{exit.department} - {exit.position}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${EXIT_TYPE_COLORS[exit.exit_type]}`}>
                        {exit.exit_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{formatDate(exit.exit_date)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{exit.reason}</td>
                    <td className="px-6 py-4"><StatusBadge status={exit.status} /></td>
                    <td className="px-6 py-4 text-right">
                      {exit.status === 'pending' && (
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => setActionConfirm({ open: true, exit, action: 'approve' })} className="p-2 hover:bg-emerald-50 rounded-lg text-emerald-600 hover:text-emerald-700" title="Approve">
                            <Check size={16} />
                          </button>
                          <button onClick={() => setActionConfirm({ open: true, exit, action: 'reject' })} className="p-2 hover:bg-red-50 rounded-lg text-red-600 hover:text-red-700" title="Reject">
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

      <ConfirmDialog
        open={actionConfirm.open}
        title={`${actionConfirm.action === 'approve' ? 'Approve' : 'Reject'} Exit Request`}
        message={`Are you sure you want to ${actionConfirm.action} this exit request for ${actionConfirm.exit?.employee}?`}
        confirmLabel={actionConfirm.action === 'approve' ? 'Approve' : 'Reject'}
        onConfirm={handleAction}
        onCancel={() => setActionConfirm({ open: false, exit: null, action: null })}
        variant={actionConfirm.action === 'approve' ? 'info' : 'danger'}
      />
    </div>
  );
}
