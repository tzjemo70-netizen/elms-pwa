import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { exitsApi } from '../../api/exits';
import { formatDate } from '../../utils/date';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Check, X, ClipboardCheck } from 'lucide-react';
import type { ExitRequest } from '../../types';

export default function EmployeeClearance() {
  const { session } = useAuth();
  const [exits, setExits] = useState<ExitRequest[]>([]);
  const [loading, setLoading] = useState(true);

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

  const clearanceFields: { key: 'it' | 'hr' | 'finance' | 'stores'; label: string; icon: string }[] = [
    { key: 'it', label: 'IT Department', icon: '💻' },
    { key: 'hr', label: 'HR Department', icon: '👥' },
    { key: 'finance', label: 'Finance', icon: '💰' },
    { key: 'stores', label: 'Stores', icon: '📦' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const approvedExit = exits.find(e => e.status === 'approved');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My Clearance Status</h1>

      {!approvedExit ? (
        <div className="bg-gray-50 rounded-2xl p-8 text-center">
          <ClipboardCheck size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No approved exit request found.</p>
          <p className="text-sm text-gray-400 mt-2">Submit an exit request to view clearance status.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Exit Details</h2>
            <div className="mt-2 space-y-2">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Exit Type:</span> {approvedExit.exit_type}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Exit Date:</span> {formatDate(approvedExit.exit_date)}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Status:</span> <StatusBadge status={approvedExit.status} />
              </p>
            </div>
          </div>

          <h3 className="text-md font-semibold text-gray-900 mb-4">Clearance Progress</h3>

          <div className="space-y-4">
            {clearanceFields.map(field => {
              const status = approvedExit[`clearance_${field.key}`];
              return (
                <div key={field.key} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl">
                    {field.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{field.label}</p>
                    <p className="text-xs text-gray-500">
                      {status === 'completed' ? 'Clearance completed' : 'Pending clearance'}
                    </p>
                  </div>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    status === 'completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-200 text-gray-400'
                  }`}>
                    {status === 'completed' ? <Check size={20} /> : <X size={20} />}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-xl">
            <p className="text-sm text-blue-700">
              Visit each department to complete your clearance process before your exit date.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
