import { useState, useEffect } from 'react';
import { Search, Users } from 'lucide-react';
import { employeesApi } from '../../api/employees';
import { DEPARTMENTS } from '../../utils/constants';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import RoleBadge from '../../components/RoleBadge';
import type { User } from '../../types';

export default function HRBalance() {
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [editingEmployee, setEditingEmployee] = useState<User | null>(null);
  const [balances, setBalances] = useState({ annual: 0, sick: 0, emergency: 0, maternity: 0, paternity: 0 });

  useEffect(() => {
    loadEmployees();
  }, [search, filterDept]);

  const loadEmployees = async () => {
    setLoading(true);
    const data = await employeesApi.list({
      search,
      department: filterDept || undefined,
      role: 'employee',
    });
    setEmployees(data);
    setLoading(false);
  };

  const handleEdit = (emp: User) => {
    setEditingEmployee(emp);
    setBalances({
      annual: emp.leave_annual,
      sick: emp.leave_sick,
      emergency: emp.leave_emergency,
      maternity: emp.leave_maternity,
      paternity: emp.leave_paternity,
    });
  };

  const handleSave = async () => {
    if (!editingEmployee) return;
    await employeesApi.update(editingEmployee.id, {
      leave_annual: balances.annual,
      leave_sick: balances.sick,
      leave_emergency: balances.emergency,
      leave_maternity: balances.maternity,
      leave_paternity: balances.paternity,
    });
    setEditingEmployee(null);
    loadEmployees();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Leave Balance Management</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search employees..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
          </div>
          <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
            <option value="">All Departments</option>
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : employees.length === 0 ? (
          <EmptyState icon={Users} title="No employees found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Employee</th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Annual</th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Sick</th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Emergency</th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Maternity</th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Paternity</th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {employees.map(emp => (
                  <tr key={emp.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{emp.name}</p>
                        <p className="text-xs text-gray-500">{emp.department}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex px-2.5 py-1 text-sm font-semibold bg-blue-50 text-blue-700 rounded-lg">{emp.leave_annual}</span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex px-2.5 py-1 text-sm font-semibold bg-red-50 text-red-700 rounded-lg">{emp.leave_sick}</span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex px-2.5 py-1 text-sm font-semibold bg-amber-50 text-amber-700 rounded-lg">{emp.leave_emergency}</span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex px-2.5 py-1 text-sm font-semibold bg-pink-50 text-pink-700 rounded-lg">{emp.leave_maternity}</span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex px-2.5 py-1 text-sm font-semibold bg-emerald-50 text-emerald-700 rounded-lg">{emp.leave_paternity}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleEdit(emp)} className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-sm font-medium rounded-lg transition-colors">
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editingEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setEditingEmployee(null)} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit Leave Balance - {editingEmployee.name}</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Annual Leave</label>
                <input type="number" value={balances.annual} onChange={e => setBalances({ ...balances, annual: parseInt(e.target.value) || 0 })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sick Leave</label>
                <input type="number" value={balances.sick} onChange={e => setBalances({ ...balances, sick: parseInt(e.target.value) || 0 })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Leave</label>
                <input type="number" value={balances.emergency} onChange={e => setBalances({ ...balances, emergency: parseInt(e.target.value) || 0 })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Maternity Leave</label>
                <input type="number" value={balances.maternity} onChange={e => setBalances({ ...balances, maternity: parseInt(e.target.value) || 0 })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Paternity Leave</label>
                <input type="number" value={balances.paternity} onChange={e => setBalances({ ...balances, paternity: parseInt(e.target.value) || 0 })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm" />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setEditingEmployee(null)} className="flex-1 py-2.5 px-4 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl">Cancel</button>
              <button onClick={handleSave} className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#3F51B5] hover:opacity-90 rounded-xl">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
