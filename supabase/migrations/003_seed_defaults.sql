-- Seed default configuration data for WorkforceHub

INSERT INTO company_settings (company_name, timezone, working_days, employee_id_prefix)
VALUES (
  'WorkforceHub',
  'Asia/Kolkata',
  ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  'EMP'
);

INSERT INTO attendance_rules (
  office_start_time,
  office_end_time,
  grace_period_minutes,
  break_duration_minutes,
  half_day_threshold_minutes,
  allow_good_morning_checkin,
  auto_flag_missing_checkout,
  timezone
) VALUES (
  '10:00:00',
  '18:00:00',
  10,
  60,
  240,
  false,
  true,
  'Asia/Kolkata'
);

INSERT INTO shifts (name, code, start_time, end_time, grace_period_minutes, break_duration_minutes, half_day_threshold_minutes, weekly_off_days)
VALUES
  ('G Shift (General)', 'G', '10:00:00', '18:00:00', 10, 60, 240, ARRAY['Sunday']),
  ('A Shift (Morning)', 'A', '06:00:00', '14:00:00', 10, 45, 240, ARRAY['Sunday']),
  ('B Shift (Afternoon)', 'B', '14:00:00', '22:00:00', 10, 45, 240, ARRAY['Sunday']);

INSERT INTO leave_types (name, code, default_days_per_year, is_paid, requires_approval)
VALUES
  ('Casual Leave', 'CL', 12, true, true),
  ('Sick Leave', 'SL', 10, true, true),
  ('Personal Leave', 'PL', 5, true, true),
  ('Unpaid Leave', 'LWP', 30, false, true),
  ('Emergency Leave', 'EL', 5, true, true);

INSERT INTO departments (name, code, description)
VALUES
  ('Engineering', 'ENG', 'Software Development & Infrastructure'),
  ('Human Resources', 'HR', 'People Operations & Talent'),
  ('Operations', 'OPS', 'Business & Daily Operations'),
  ('Sales & Marketing', 'SLS', 'Growth, Sales & Partnerships');

-- Initial WhatsApp integration record: explicitly disconnected and group_access_supported = false
INSERT INTO whatsapp_integrations (provider, webhook_verify_token_configured, group_access_supported, connection_status)
VALUES ('meta_cloud_api', false, false, 'disconnected');
