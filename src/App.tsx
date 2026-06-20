import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/layout/Layout';
import Login from './pages/auth/Login';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminEmployees from './pages/admin/Employees';
import AdminLeaves from './pages/admin/Leaves';
import AdminExits from './pages/admin/Exits';
import AdminClearance from './pages/admin/Clearance';
import AdminReports from './pages/admin/Reports';
import AdminAudit from './pages/admin/Audit';
import AdminSettings from './pages/admin/Settings';

// HR pages
import HRDashboard from './pages/hr/Dashboard';
import HREmployees from './pages/hr/Employees';
import HRLeaves from './pages/hr/Leaves';
import HRAssign from './pages/hr/Assign';
import HRBalance from './pages/hr/Balance';
import HRCalendar from './pages/hr/Calendar';
import HRExits from './pages/hr/Exits';
import HRReports from './pages/hr/Reports';

// HOD pages
import HODDashboard from './pages/hod/Dashboard';
import HODTeam from './pages/hod/Team';
import HODLeaves from './pages/hod/Leaves';
import HODMyLeave from './pages/hod/MyLeave';
import HODCalendar from './pages/hod/Calendar';
import HODClearance from './pages/hod/Clearance';

// Employee pages
import EmployeeDashboard from './pages/employee/Dashboard';
import EmployeeProfile from './pages/employee/Profile';
import EmployeeApplyLeave from './pages/employee/ApplyLeave';
import EmployeeHistory from './pages/employee/History';
import EmployeeCalendar from './pages/employee/Calendar';
import EmployeeExit from './pages/employee/Exit';
import EmployeeClearance from './pages/employee/Clearance';
import EmployeeDocuments from './pages/employee/Documents';

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: string[] }) {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(session.role)) {
    const redirects: Record<string, string> = {
      admin: '/admin/dashboard',
      hr: '/hr/dashboard',
      hod: '/hod/dashboard',
      employee: '/employee/dashboard',
    };
    return <Navigate to={redirects[session.role] || '/employee/dashboard'} replace />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (session) {
    const redirects: Record<string, string> = {
      admin: '/admin/dashboard',
      hr: '/hr/dashboard',
      hod: '/hod/dashboard',
      employee: '/employee/dashboard',
    };
    return <Navigate to={redirects[session.role] || '/employee/dashboard'} replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="employees" element={<AdminEmployees />} />
        <Route path="leaves" element={<AdminLeaves />} />
        <Route path="exits" element={<AdminExits />} />
        <Route path="clearance" element={<AdminClearance />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="audit" element={<AdminAudit />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* HR Routes */}
      <Route path="/hr" element={<ProtectedRoute allowedRoles={['hr', 'admin']}><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/hr/dashboard" replace />} />
        <Route path="dashboard" element={<HRDashboard />} />
        <Route path="employees" element={<HREmployees />} />
        <Route path="leaves" element={<HRLeaves />} />
        <Route path="assign" element={<HRAssign />} />
        <Route path="balance" element={<HRBalance />} />
        <Route path="calendar" element={<HRCalendar />} />
        <Route path="exits" element={<HRExits />} />
        <Route path="reports" element={<HRReports />} />
      </Route>

      {/* HOD Routes */}
      <Route path="/hod" element={<ProtectedRoute allowedRoles={['hod', 'admin']}><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/hod/dashboard" replace />} />
        <Route path="dashboard" element={<HODDashboard />} />
        <Route path="team" element={<HODTeam />} />
        <Route path="leaves" element={<HODLeaves />} />
        <Route path="my-leave" element={<HODMyLeave />} />
        <Route path="calendar" element={<HODCalendar />} />
        <Route path="clearance" element={<HODClearance />} />
      </Route>

      {/* Employee Routes */}
      <Route path="/employee" element={<ProtectedRoute allowedRoles={['employee', 'hod', 'hr', 'admin']}><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/employee/dashboard" replace />} />
        <Route path="dashboard" element={<EmployeeDashboard />} />
        <Route path="profile" element={<EmployeeProfile />} />
        <Route path="apply" element={<EmployeeApplyLeave />} />
        <Route path="history" element={<EmployeeHistory />} />
        <Route path="calendar" element={<EmployeeCalendar />} />
        <Route path="exit" element={<EmployeeExit />} />
        <Route path="clearance" element={<EmployeeClearance />} />
        <Route path="documents" element={<EmployeeDocuments />} />
      </Route>

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
