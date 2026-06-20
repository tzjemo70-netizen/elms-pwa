-- Employees table
CREATE TABLE employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  password text NOT NULL DEFAULT 'admin123',
  phone text,
  department text NOT NULL DEFAULT 'General',
  position text NOT NULL DEFAULT 'Staff',
  role text DEFAULT 'employee' CHECK(role IN ('admin','hr','hod','employee')),
  status text DEFAULT 'active' CHECK(status IN ('active','suspended','inactive')),
  join_date date,
  address text,
  avatar text,
  leave_annual integer DEFAULT 21,
  leave_sick integer DEFAULT 14,
  leave_emergency integer DEFAULT 5,
  leave_maternity integer DEFAULT 90,
  leave_paternity integer DEFAULT 5,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Leave requests table
CREATE TABLE leave_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  leave_type text NOT NULL CHECK(leave_type IN ('Annual','Sick','Emergency','Maternity','Paternity')),
  duration text DEFAULT 'Full Day' CHECK(duration IN ('Full Day','Half Day AM','Half Day PM')),
  start_date date NOT NULL,
  end_date date NOT NULL,
  days decimal NOT NULL DEFAULT 1,
  status text DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','cancelled')),
  reason text,
  reject_reason text,
  contact_number text,
  emergency_contact text,
  attachment text,
  submitted_date date NOT NULL,
  approved_by uuid REFERENCES employees(id),
  approved_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Exit requests table
CREATE TABLE exit_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  exit_type text NOT NULL CHECK(exit_type IN ('Resignation','Retirement','Termination','Transfer','Other')),
  exit_date date NOT NULL,
  status text DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
  reason text,
  handover_notes text,
  clearance_it text DEFAULT 'pending' CHECK(clearance_it IN ('pending','completed')),
  clearance_hr text DEFAULT 'pending' CHECK(clearance_hr IN ('pending','completed')),
  clearance_finance text DEFAULT 'pending' CHECK(clearance_finance IN ('pending','completed')),
  clearance_stores text DEFAULT 'pending' CHECK(clearance_stores IN ('pending','completed')),
  approved_by uuid REFERENCES employees(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Documents table
CREATE TABLE documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  name text NOT NULL,
  file_type text,
  file_size text,
  file_data text,
  uploaded_at timestamptz DEFAULT now()
);

-- Audit logs table
CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action text NOT NULL,
  user_name text NOT NULL,
  user_id uuid,
  details text,
  ip_address text,
  created_at timestamptz DEFAULT now()
);

-- Company settings table
CREATE TABLE company_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value text,
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE exit_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for employees
CREATE POLICY "select_employees" ON employees FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "insert_employees" ON employees FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "update_employees" ON employees FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_employees" ON employees FOR DELETE TO anon, authenticated USING (true);

-- RLS Policies for leave_requests
CREATE POLICY "select_leave_requests" ON leave_requests FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "insert_leave_requests" ON leave_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "update_leave_requests" ON leave_requests FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_leave_requests" ON leave_requests FOR DELETE TO anon, authenticated USING (true);

-- RLS Policies for exit_requests
CREATE POLICY "select_exit_requests" ON exit_requests FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "insert_exit_requests" ON exit_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "update_exit_requests" ON exit_requests FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_exit_requests" ON exit_requests FOR DELETE TO anon, authenticated USING (true);

-- RLS Policies for documents
CREATE POLICY "select_documents" ON documents FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "insert_documents" ON documents FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "delete_documents" ON documents FOR DELETE TO anon, authenticated USING (true);

-- RLS Policies for audit_logs
CREATE POLICY "select_audit_logs" ON audit_logs FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "insert_audit_logs" ON audit_logs FOR INSERT TO anon, authenticated WITH CHECK (true);

-- RLS Policies for company_settings
CREATE POLICY "select_company_settings" ON company_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "update_company_settings" ON company_settings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "insert_company_settings" ON company_settings FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Create indexes
CREATE INDEX idx_employees_department ON employees(department);
CREATE INDEX idx_employees_role ON employees(role);
CREATE INDEX idx_employees_status ON employees(status);
CREATE INDEX idx_leave_requests_employee ON leave_requests(employee_id);
CREATE INDEX idx_leave_requests_status ON leave_requests(status);
CREATE INDEX idx_exit_requests_employee ON exit_requests(employee_id);