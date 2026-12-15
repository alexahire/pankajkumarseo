-- PWA, Geofence, Selfie, Feedback, Leave Balances, Corrections & Announcements

ALTER TABLE attendance
  ADD COLUMN IF NOT EXISTS check_in_lat DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS check_in_lng DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS check_in_accuracy DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS check_in_address TEXT,
  ADD COLUMN IF NOT EXISTS is_inside_geofence BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS selfie_url TEXT;

ALTER TABLE company_settings
  ADD COLUMN IF NOT EXISTS office_lat DOUBLE PRECISION DEFAULT 28.6139,
  ADD COLUMN IF NOT EXISTS office_lng DOUBLE PRECISION DEFAULT 77.2090,
  ADD COLUMN IF NOT EXISTS geofence_radius_meters INTEGER DEFAULT 150,
  ADD COLUMN IF NOT EXISTS selfie_mode TEXT DEFAULT 'optional' CHECK (selfie_mode IN ('required', 'optional', 'off')),
  ADD COLUMN IF NOT EXISTS block_outside_geofence BOOLEAN DEFAULT false;

-- Leave Balances
CREATE TABLE IF NOT EXISTS leave_balances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  leave_type_id UUID NOT NULL REFERENCES leave_types(id) ON DELETE CASCADE,
  year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM CURRENT_DATE),
  total_days NUMERIC(5,1) NOT NULL DEFAULT 12,
  used_days NUMERIC(5,1) NOT NULL DEFAULT 0,
  UNIQUE (employee_id, leave_type_id, year)
);

-- Attendance Correction Requests
CREATE TABLE IF NOT EXISTS attendance_correction_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  attendance_id UUID REFERENCES attendance(id) ON DELETE SET NULL,
  attendance_date DATE NOT NULL,
  requested_check_in TIMESTAMPTZ,
  requested_check_out TIMESTAMPTZ,
  reason TEXT NOT NULL,
  status leave_status NOT NULL DEFAULT 'pending',
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewer_remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Employee Feedback
CREATE TYPE feedback_status AS ENUM ('submitted', 'under_review', 'in_progress', 'resolved');

CREATE TABLE IF NOT EXISTS feedback (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT false,
  status feedback_status NOT NULL DEFAULT 'submitted',
  admin_remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Announcements
CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE leave_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_correction_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Employees view own leave_balances" ON leave_balances FOR SELECT USING (employee_id = get_my_employee_id());
CREATE POLICY "Admin/HR manage leave_balances" ON leave_balances FOR ALL USING (get_my_role() IN ('super_admin', 'hr_manager'));

CREATE POLICY "Employees view/create own corrections" ON attendance_correction_requests FOR SELECT USING (employee_id = get_my_employee_id());
CREATE POLICY "Employees insert own corrections" ON attendance_correction_requests FOR INSERT WITH CHECK (employee_id = get_my_employee_id());
CREATE POLICY "Admin/HR manage corrections" ON attendance_correction_requests FOR ALL USING (get_my_role() IN ('super_admin', 'hr_manager'));

CREATE POLICY "Employees view/create own feedback" ON feedback FOR SELECT USING (employee_id = get_my_employee_id());
CREATE POLICY "Employees insert feedback" ON feedback FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admin/HR manage feedback" ON feedback FOR ALL USING (get_my_role() IN ('super_admin', 'hr_manager'));

CREATE POLICY "Authenticated read announcements" ON announcements FOR SELECT TO authenticated USING (is_active = true);
CREATE POLICY "Admin/HR manage announcements" ON announcements FOR ALL USING (get_my_role() IN ('super_admin', 'hr_manager'));
