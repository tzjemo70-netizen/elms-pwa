export const COLORS = {
  primary: '#3F51B5',
  primaryDark: '#303F9F',
  accent: '#FF4081',
  backgroundLight: '#f0f4ff',
  backgroundDark: '#0f172a',
  surfaceLight: '#ffffff',
  surfaceDark: '#1e293b',
  textLight: '#1e293b',
  textDark: '#f1f5f9',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
};

export const DEPARTMENTS = [
  'Administration',
  'Human Resources',
  'IT',
  'Finance',
  'Marketing',
  'Operations',
  'Sales',
  'Customer Service',
  'Research & Development',
  'Legal',
];

export const LEAVE_TYPES = [
  { value: 'Annual', label: 'Annual Leave', color: 'bg-blue-500' },
  { value: 'Sick', label: 'Sick Leave', color: 'bg-red-500' },
  { value: 'Emergency', label: 'Emergency Leave', color: 'bg-amber-500' },
  { value: 'Maternity', label: 'Maternity Leave', color: 'bg-pink-500' },
  { value: 'Paternity', label: 'Paternity Leave', color: 'bg-green-500' },
];

export const EXIT_TYPES = [
  { value: 'Resignation', label: 'Resignation' },
  { value: 'Retirement', label: 'Retirement' },
  { value: 'Termination', label: 'Termination' },
  { value: 'Transfer', label: 'Transfer' },
  { value: 'Other', label: 'Other' },
];

export const DURATION_TYPES = [
  { value: 'Full Day', label: 'Full Day' },
  { value: 'Half Day AM', label: 'Half Day (AM)' },
  { value: 'Half Day PM', label: 'Half Day (PM)' },
];

export const STATUS_STYLES = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
  cancelled: 'bg-gray-100 text-gray-700',
  active: 'bg-emerald-100 text-emerald-700',
  suspended: 'bg-amber-100 text-amber-700',
  inactive: 'bg-gray-100 text-gray-700',
  completed: 'bg-emerald-100 text-emerald-700',
};

export const ROLE_STYLES = {
  admin: 'bg-red-100 text-red-700',
  hr: 'bg-purple-100 text-purple-700',
  hod: 'bg-blue-100 text-blue-700',
  employee: 'bg-gray-100 text-gray-700',
};

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const SESSION_KEY = 'elms_session';
