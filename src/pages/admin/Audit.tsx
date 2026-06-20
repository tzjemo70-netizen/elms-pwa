import { useEffect, useState } from 'react';
import { Shield, Trash2, Clock } from 'lucide-react';
import { auditApi } from '../../api/audit';
import { formatDateTime } from '../../utils/date';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import type { AuditLog } from '../../types';

export default function AdminAudit() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [clearConfirm, setClearConfirm] = useState(false);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setLoading(true);
    const data = await auditApi.list();
    setLogs(data);
    setLoading(false);
  };

  const handleClear = async () => {
    await auditApi.clear();
    setClearConfirm(false);
    loadLogs();
  };

  const ACTION_COLORS: Record<string, string> = {
    'Login': 'bg-blue-100 text-blue-700',
    'Logout': 'bg-gray-100 text-gray-700',
    'Leave Applied': 'bg-amber-100 text-amber-700',
    'Leave Approved': 'bg-emerald-100 text-emerald-700',
    'Leave Rejected': 'bg-red-100 text-red-700',
    'Leave Cancelled': 'bg-gray-100 text-gray-700',
    'Employee Added': 'bg-emerald-100 text-emerald-700',
    'Employee Updated': 'bg-blue-100 text-blue-700',
    'Employee Deleted': 'bg-red-100 text-red-700',
    'Exit Request Submitted': 'bg-amber-100 text-amber-700',
    'Exit approved': 'bg-emerald-100 text-emerald-700',
    'Exit rejected': 'bg-red-100 text-red-700',
    'Clearance Updated': 'bg-purple-100 text-purple-700',
    'Password Changed': 'bg-blue-100 text-blue-700',
    'Profile Updated': 'bg-blue-100 text-blue-700',
    'Balance Updated': 'bg-purple-100 text-purple-700',
    'Document Uploaded': 'bg-emerald-100 text-emerald-700',
    'Document Deleted': 'bg-red-100 text-red-700',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Audit Logs</h1>
        <button onClick={() => setClearConfirm(true)} className="flex items-center gap-2 px-4 py-2.5 text-red-600 bg-red-50 hover:bg-red-100 text-sm font-semibold rounded-xl transition-colors">
          <Trash2 size={18} />
          Clear Logs
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : logs.length === 0 ? (
          <EmptyState icon={Shield} title="No audit logs" description="System activity will be logged here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Action</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">User</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Details</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {logs.map(log => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${ACTION_COLORS[log.action] || 'bg-gray-100 text-gray-700'}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{log.user_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-sm truncate">{log.details || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-gray-400" />
                        {formatDateTime(log.created_at)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={clearConfirm}
        title="Clear Audit Logs"
        message="Are you sure you want to clear all audit logs? This action cannot be undone."
        confirmLabel="Clear All"
        onConfirm={handleClear}
        onCancel={() => setClearConfirm(false)}
        variant="danger"
      />
    </div>
  );
}
