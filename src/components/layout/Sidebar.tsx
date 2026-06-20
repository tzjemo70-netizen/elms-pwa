import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  FileText,
  ClipboardCheck,
  BarChart3,
  Settings,
  LogOut,
  User,
  Briefcase,
  UserPlus,
  Calendar,
  History,
  FileDown,
  Shield,
  UserCog,
  Clock,
  X,
} from 'lucide-react';
import { useState, useEffect } from 'react';

const navItems = {
  admin: [
    { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/employees', label: 'Employees', icon: Users },
    { path: '/admin/leaves', label: 'Leave Requests', icon: CalendarDays },
    { path: '/admin/exits', label: 'Exit Requests', icon: FileText },
    { path: '/admin/clearance', label: 'Clearance', icon: ClipboardCheck },
    { path: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { path: '/admin/audit', label: 'Audit Logs', icon: Shield },
    { path: '/admin/settings', label: 'Settings', icon: Settings },
  ],
  hr: [
    { path: '/hr/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/hr/employees', label: 'Employees', icon: Users },
    { path: '/hr/leaves', label: 'Leave Requests', icon: CalendarDays },
    { path: '/hr/assign', label: 'Assign Leave', icon: UserPlus },
    { path: '/hr/balance', label: 'Leave Balance', icon: Briefcase },
    { path: '/hr/calendar', label: 'Calendar', icon: Calendar },
    { path: '/hr/exits', label: 'Exit Requests', icon: FileText },
    { path: '/hr/reports', label: 'Reports', icon: BarChart3 },
  ],
  hod: [
    { path: '/hod/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/hod/team', label: 'Team', icon: Users },
    { path: '/hod/leaves', label: 'Leave Requests', icon: CalendarDays },
    { path: '/hod/my-leave', label: 'My Leave', icon: Clock },
    { path: '/hod/calendar', label: 'Calendar', icon: Calendar },
    { path: '/hod/clearance', label: 'Clearance', icon: ClipboardCheck },
  ],
  employee: [
    { path: '/employee/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/employee/profile', label: 'My Profile', icon: User },
    { path: '/employee/apply', label: 'Apply Leave', icon: CalendarDays },
    { path: '/employee/history', label: 'My History', icon: History },
    { path: '/employee/calendar', label: 'Calendar', icon: Calendar },
    { path: '/employee/exit', label: 'Exit Request', icon: FileText },
    { path: '/employee/clearance', label: 'Clearance', icon: ClipboardCheck },
    { path: '/employee/documents', label: 'Documents', icon: FileDown },
  ],
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: Props) {
  const { session, logout } = useAuth();
  const location = useLocation();
  const role = session?.role || 'employee';
  const items = navItems[role as keyof typeof navItems] || navItems.employee;

  useEffect(() => {
    if (isOpen) {
      onClose();
    }
  }, [location.pathname]);

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/20 z-40 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col transform transition-transform duration-300 lg:transform-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100 lg:hidden">
          <span className="font-bold text-gray-900">ELMS</span>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4">
          <nav className="space-y-1">
            {items.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
                style={({ isActive }) => ({
                  backgroundColor: isActive ? '#3F51B5' : 'transparent',
                })}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-4 px-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <UserCog size={20} className="text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{session?.name}</p>
              <p className="text-xs text-gray-500 truncate">{session?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors"
          >
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
