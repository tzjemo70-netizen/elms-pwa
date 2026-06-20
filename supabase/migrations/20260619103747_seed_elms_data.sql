-- Insert Admin
INSERT INTO employees (name, email, password, department, position, role, status, join_date, leave_annual, leave_sick, leave_emergency, leave_maternity, leave_paternity)
VALUES ('System Admin', 'admin@elms.com', 'admin123', 'Administration', 'System Administrator', 'admin', 'active', '2020-01-01', 0, 0, 0, 0, 0);

-- Insert HR
INSERT INTO employees (name, email, password, department, position, role, status, join_date, leave_annual, leave_sick, leave_emergency, leave_maternity, leave_paternity)
VALUES ('HR Manager', 'hr@elms.com', 'admin123', 'Human Resources', 'HR Manager', 'hr', 'active', '2020-03-15', 21, 14, 5, 90, 5);

-- Insert HOD
INSERT INTO employees (name, email, password, department, position, role, status, join_date, leave_annual, leave_sick, leave_emergency, leave_maternity, leave_paternity)
VALUES ('IT Head', 'hod@elms.com', 'admin123', 'IT', 'Head of IT Department', 'hod', 'active', '2019-06-01', 18, 10, 3, 0, 5);

-- Insert Employees
INSERT INTO employees (name, email, password, department, position, role, status, join_date, leave_annual, leave_sick, leave_emergency, leave_maternity, leave_paternity)
VALUES 
('John Employee', 'employee@elms.com', 'admin123', 'IT', 'Software Developer', 'employee', 'active', '2021-09-01', 15, 8, 2, 0, 5),
('Alice Mwangi', 'alice@elms.com', 'admin123', 'Finance', 'Accountant', 'employee', 'active', '2021-01-10', 12, 14, 5, 90, 0),
('Bob Kamau', 'bob@elms.com', 'admin123', 'IT', 'Network Engineer', 'employee', 'active', '2022-03-20', 10, 5, 2, 0, 5),
('Carol Osei', 'carol@elms.com', 'admin123', 'Marketing', 'Marketing Officer', 'employee', 'active', '2020-07-15', 5, 14, 0, 0, 0),
('David Nkosi', 'david@elms.com', 'admin123', 'Operations', 'Operations Manager', 'employee', 'active', '2018-11-01', 21, 14, 5, 0, 5);

-- Insert company settings
INSERT INTO company_settings (key, value) VALUES 
('company_name', 'ELMS Corporation'),
('company_email', 'info@elms.com'),
('company_phone', '+255 700 000 000'),
('company_website', 'www.elms.com'),
('company_address', 'Dar es Salaam, Tanzania'),
('default_annual', '21'),
('default_sick', '14'),
('default_emergency', '5'),
('default_maternity', '90'),
('default_paternity', '5'),
('default_notice', '3');

-- Insert audit log
INSERT INTO audit_logs (action, user_name, user_id, details) 
VALUES ('System Initialized', 'System', NULL, 'ELMS system initialized with demo data');