export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  phone: string | null;
  department: string;
  position: string;
  role: 'admin' | 'hr' | 'hod' | 'employee';
  status: 'active' | 'suspended' | 'inactive';
  join_date: string | null;
  address: string | null;
  avatar: string | null;
  leave_annual: number;
  leave_sick: number;
  leave_emergency: number;
  leave_maternity: number;
  leave_paternity: number;
  created_at: string;
  updated_at: string;
}

export interface Session {
  userId: string;
  role: string;
  name: string;
  email: string;
  department?: string;
}

export interface LeaveBalance {
  annual: number;
  sick: number;
  emergency: number;
  maternity: number;
  paternity: number;
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  employee?: string;
  department?: string;
  employee_email?: string;
  leave_type: 'Annual' | 'Sick' | 'Emergency' | 'Maternity' | 'Paternity';
  duration: 'Full Day' | 'Half Day AM' | 'Half Day PM';
  start_date: string;
  end_date: string;
  days: number;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reason: string | null;
  reject_reason: string | null;
  contact_number: string | null;
  emergency_contact: string | null;
  attachment: string | null;
  submitted_date: string;
  approved_by: string | null;
  approved_by_name?: string;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExitRequest {
  id: string;
  employee_id: string;
  employee?: string;
  department?: string;
  position?: string;
  exit_type: 'Resignation' | 'Retirement' | 'Termination' | 'Transfer' | 'Other';
  exit_date: string;
  status: 'pending' | 'approved' | 'rejected';
  reason: string | null;
  handover_notes: string | null;
  clearance_it: 'pending' | 'completed';
  clearance_hr: 'pending' | 'completed';
  clearance_finance: 'pending' | 'completed';
  clearance_stores: 'pending' | 'completed';
  approved_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Document {
  id: string;
  employee_id: string;
  name: string;
  file_type: string | null;
  file_size: string | null;
  file_data: string | null;
  uploaded_at: string;
}

export interface AuditLog {
  id: string;
  action: string;
  user_name: string;
  user_id: string | null;
  details: string | null;
  ip_address: string | null;
  created_at: string;
}

export interface CompanySettings {
  company_name: string;
  company_email: string;
  company_phone: string;
  company_website: string;
  company_address: string;
  default_annual: number;
  default_sick: number;
  default_emergency: number;
  default_maternity: number;
  default_paternity: number;
  default_notice: number;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  pendingLeaves: number;
  onLeaveToday: number;
  pendingExits: number;
  suspendedEmployees: number;
  approvedLeaves: number;
  totalLeaveDays: number;
  deptDistribution: { department: string; count: number }[];
  leaveTrend: { month: number; count: number }[];
  leaveByType: { leave_type: string; count: number; total_days: number }[];
  deptLeaveStats?: { department: string; leave_count: number; total_days: number }[];
  teamMembers?: number;
  hodDepartment?: string;
  newEmployeesThisMonth?: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export type Theme = 'light' | 'dark';
