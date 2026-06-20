import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { employeesApi } from '../../api/employees';
import { User } from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import RoleBadge from '../../components/RoleBadge';
import LeaveBalanceCard from '../../components/LeaveBalanceCard';
import type { User as UserType } from '../../types';

export default function HODTeam() {
  const { session } = useAuth();
  const [team, setTeam] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.department) {
      loadTeam();
    }
  }, [session?.department]);

  const loadTeam = async () => {
    setLoading(true);
    const data = await employeesApi.getByDepartment(session?.department || '');
    setTeam(data);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" text="Loading team..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Team</h1>
        <span className="text-sm text-gray-500">{session?.department}</span>
      </div>

      {team.length === 0 ? (
        <EmptyState icon={User} title="No team members" description="You don't have any team members yet." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {team.map(member => (
            <div key={member.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                  <span className="text-white text-lg font-semibold">{member.name.charAt(0)}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">{member.name}</p>
                  <p className="text-xs text-gray-500">{member.position}</p>
                </div>
                <StatusBadge status={member.status} />
              </div>

              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-gray-50 rounded-lg p-2 text-center">
                  <p className="text-lg font-bold text-blue-600">{member.leave_annual}</p>
                  <p className="text-xs text-gray-500">Annual</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-2 text-center">
                  <p className="text-lg font-bold text-red-600">{member.leave_sick}</p>
                  <p className="text-xs text-gray-500">Sick</p>
                </div>
              </div>

              <div className="text-xs text-gray-500">
                <p>{member.email}</p>
                <p>{member.phone || 'No phone'}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
