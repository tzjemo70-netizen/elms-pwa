import { useEffect, useState } from 'react';
import { Check, X, ClipboardCheck } from 'lucide-react';
import { exitsApi } from '../../api/exits';
import { formatDate } from '../../utils/date';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import type { ExitRequest } from '../../types';

export default function AdminClearance() {
  const [exits, setExits] = useState<ExitRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExits();
  }, []);

  const loadExits = async () => {
    setLoading(true);
    const data = await exitsApi.list({ status: 'approved' });
    setExits(data);
    setLoading(false);
  };

  const handleClearance = async (id: string, dept: 'it' | 'hr' | 'finance' | 'stores', status: 'completed' | 'pending') => {
    await exitsApi.updateClearance(id, dept, status);
    loadExits();
  };

  const clearanceFields: { key: 'it' | 'hr' | 'finance' | 'stores'; label: string }[] = [
    { key: 'it', label: 'IT' },
    { key: 'hr', label: 'HR' },
    { key: 'finance', label: 'Finance' },
    { key: 'stores', label: 'Stores' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Clearance Management</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : exits.length === 0 ? (
          <EmptyState icon={ClipboardCheck} title="No pending clearances" description="Approved exit requests that need clearance will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Employee</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Exit Type</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Exit Date</th>
                  {clearanceFields.map(f => (
                    <th key={f.key} className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">{f.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {exits.map(exit => (
                  <tr key={exit.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{exit.employee}</p>
                        <p className="text-xs text-gray-500">{exit.department}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{exit.exit_type}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{formatDate(exit.exit_date)}</td>
                    {clearanceFields.map(f => (
                      <td key={f.key} className="px-4 py-4 text-center">
                        <button
                          onClick={() => handleClearance(exit.id, f.key, exit[`clearance_${f.key}`] === 'pending' ? 'completed' : 'pending')}
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors ${
                            exit[`clearance_${f.key}`] === 'completed'
                              ? 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200'
                              : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                          }`}
                          title={exit[`clearance_${f.key}`] === 'completed' ? 'Mark as pending' : 'Mark as completed'}
                        >
                          {exit[`clearance_${f.key}`] === 'completed' ? <Check size={16} /> : <X size={16} />}
                        </button>
                      </td>
                    ))}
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
