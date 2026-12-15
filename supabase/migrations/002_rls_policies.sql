-- WorkforceHub Row Level Security (RLS) Policies

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_corrections ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_processing_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_settings ENABLE ROW LEVEL SECURITY;

-- Helper functions
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS user_role AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_my_employee_id()
RETURNS UUID AS $$
  SELECT id FROM public.employees WHERE user_id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Profiles
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "Admin/HR can view all profiles" ON profiles FOR SELECT USING (get_my_role() IN ('super_admin', 'hr_manager'));
CREATE POLICY "Super Admin can manage profiles" ON profiles FOR ALL USING (get_my_role() = 'super_admin');
CREATE POLICY "Users can update own profile name/avatar" ON profiles FOR UPDATE USING (id = auth.uid());

-- Departments, Shifts, Leave Types, Holidays, Company Settings, Attendance Rules (Readable by all authenticated, writable by Admin/HR)
CREATE POLICY "Authenticated read departments" ON departments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin/HR manage departments" ON departments FOR ALL USING (get_my_role() IN ('super_admin', 'hr_manager'));

CREATE POLICY "Authenticated read shifts" ON shifts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin manage shifts" ON shifts FOR ALL USING (get_my_role() = 'super_admin');

CREATE POLICY "Authenticated read leave_types" ON leave_types FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin manage leave_types" ON leave_types FOR ALL USING (get_my_role() = 'super_admin');

CREATE POLICY "Authenticated read holidays" ON holidays FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin/HR manage holidays" ON holidays FOR ALL USING (get_my_role() IN ('super_admin', 'hr_manager'));

CREATE POLICY "Authenticated read company_settings" ON company_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin manage company_settings" ON company_settings FOR ALL USING (get_my_role() = 'super_admin');

CREATE POLICY "Authenticated read attendance_rules" ON attendance_rules FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin manage attendance_rules" ON attendance_rules FOR ALL USING (get_my_role() = 'super_admin');

-- Employees
CREATE POLICY "Employees can view own record" ON employees FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Admin/HR can view all employees" ON employees FOR SELECT USING (get_my_role() IN ('super_admin', 'hr_manager'));
CREATE POLICY "Admin/HR can insert/update employees" ON employees FOR INSERT WITH CHECK (get_my_role() IN ('super_admin', 'hr_manager'));
CREATE POLICY "Admin/HR can update employees" ON employees FOR UPDATE USING (get_my_role() IN ('super_admin', 'hr_manager'));
CREATE POLICY "Super Admin can delete employees" ON employees FOR DELETE USING (get_my_role() = 'super_admin');

-- Employee Shifts
CREATE POLICY "Employees view own shifts" ON employee_shifts FOR SELECT USING (employee_id = get_my_employee_id());
CREATE POLICY "Admin/HR manage employee_shifts" ON employee_shifts FOR ALL USING (get_my_role() IN ('super_admin', 'hr_manager'));

-- Attendance
CREATE POLICY "Employees view own attendance" ON attendance FOR SELECT USING (employee_id = get_my_employee_id());
CREATE POLICY "Employees insert own attendance" ON attendance FOR INSERT WITH CHECK (employee_id = get_my_employee_id());
CREATE POLICY "Employees update own checkout" ON attendance FOR UPDATE USING (employee_id = get_my_employee_id());
CREATE POLICY "Admin/HR manage all attendance" ON attendance FOR ALL USING (get_my_role() IN ('super_admin', 'hr_manager'));

-- Attendance Corrections (audit trail)
CREATE POLICY "Admin/HR view corrections" ON attendance_corrections FOR SELECT USING (get_my_role() IN ('super_admin', 'hr_manager'));
CREATE POLICY "Admin/HR insert corrections" ON attendance_corrections FOR INSERT WITH CHECK (get_my_role() IN ('super_admin', 'hr_manager'));

-- Leave Requests
CREATE POLICY "Employees view own leaves" ON leave_requests FOR SELECT USING (employee_id = get_my_employee_id());
CREATE POLICY "Employees create own leaves" ON leave_requests FOR INSERT WITH CHECK (employee_id = get_my_employee_id());
CREATE POLICY "Employees cancel own pending leaves" ON leave_requests FOR UPDATE USING (employee_id = get_my_employee_id() AND status = 'pending');
CREATE POLICY "Admin/HR manage all leaves" ON leave_requests FOR ALL USING (get_my_role() IN ('super_admin', 'hr_manager'));

-- WhatsApp Integration & Logs (Admin/HR only; Edge Functions use service_role)
CREATE POLICY "Admin manage whatsapp_integrations" ON whatsapp_integrations FOR ALL USING (get_my_role() = 'super_admin');
CREATE POLICY "Admin/HR view whatsapp_messages" ON whatsapp_messages FOR SELECT USING (get_my_role() IN ('super_admin', 'hr_manager'));
CREATE POLICY "Admin/HR manage message_processing_logs" ON message_processing_logs FOR ALL USING (get_my_role() IN ('super_admin', 'hr_manager'));

-- Notifications
CREATE POLICY "Users view own notifications" ON notifications FOR SELECT USING (recipient_user_id = auth.uid());
CREATE POLICY "Users update own notifications" ON notifications FOR UPDATE USING (recipient_user_id = auth.uid());
CREATE POLICY "Admin/HR insert notifications" ON notifications FOR INSERT WITH CHECK (get_my_role() IN ('super_admin', 'hr_manager') OR recipient_user_id = auth.uid());

-- Activity Logs
CREATE POLICY "Admin/HR view activity_logs" ON activity_logs FOR SELECT USING (get_my_role() IN ('super_admin', 'hr_manager'));
CREATE POLICY "Authenticated insert activity_logs" ON activity_logs FOR INSERT TO authenticated WITH CHECK (true);
