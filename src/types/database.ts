export type UserRole = 'super_admin' | 'hr_manager' | 'employee';

export type EmploymentStatus = 'active' | 'inactive' | 'on_notice' | 'terminated';

export type AttendanceStatus =
  | 'present'
  | 'late'
  | 'absent'
  | 'on_leave'
  | 'half_day'
  | 'work_from_home'
  | 'pending_verification'
  | 'weekly_off'
  | 'holiday';

export type AttendanceSource = 'whatsapp' | 'manual' | 'employee_portal';

export type VerificationStatus = 'verified' | 'pending' | 'flagged' | 'rejected';

export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export type WhatsAppConnectionStatus = 'disconnected' | 'pending_verification' | 'connected' | 'error';

export type MessageProcessingStatus =
  | 'processed'
  | 'pending'
  | 'unmatched'
  | 'duplicate'
  | 'failed'
  | 'needs_review';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  head_employee_id?: string | null;
  created_at: string;
}

export interface Shift {
  id: string;
  name: string;
  code: string;
  start_time: string;
  end_time: string;
  grace_period_minutes: number;
  break_duration_minutes: number;
  half_day_threshold_minutes: number;
  weekly_off_days: string[];
  is_active: boolean;
}

export interface Employee {
  id: string;
  employee_code: string;
  user_id?: string | null;
  full_name: string;
  email: string;
  phone?: string | null;
  whatsapp_number?: string | null;
  avatar_url?: string | null;
  department_id?: string | null;
  department?: Department | null;
  designation: string;
  joining_date: string;
  employment_status: EmploymentStatus;
  reporting_manager_id?: string | null;
  default_shift_id?: string | null;
  default_shift?: Shift | null;
  created_at: string;
  updated_at: string;
}

export interface AttendanceRecord {
  id: string;
  employee_id: string;
  employee?: Employee | null;
  attendance_date: string;
  shift_id?: string | null;
  shift?: Shift | null;
  check_in_at?: string | null;
  check_out_at?: string | null;
  working_minutes: number;
  break_minutes: number;
  late_minutes: number;
  early_departure_minutes: number;
  status: AttendanceStatus;
  source: AttendanceSource;
  verification_status: VerificationStatus;
  approved_by?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeaveType {
  id: string;
  name: string;
  code: string;
  default_days_per_year: number;
  is_paid: boolean;
  requires_approval: boolean;
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  employee?: Employee | null;
  leave_type_id: string;
  leave_type?: LeaveType | null;
  start_date: string;
  end_date: string;
  is_half_day: boolean;
  half_day_period?: 'first_half' | 'second_half' | null;
  reason: string;
  status: LeaveStatus;
  reviewed_by?: string | null;
  reviewer_remarks?: string | null;
  reviewed_at?: string | null;
  source: AttendanceSource;
  created_at: string;
}

export interface AttendanceRules {
  id: string;
  office_start_time: string;
  office_end_time: string;
  grace_period_minutes: number;
  break_duration_minutes: number;
  half_day_threshold_minutes: number;
  allow_good_morning_checkin: boolean;
  auto_flag_missing_checkout: boolean;
  timezone: string;
}

export interface WhatsAppIntegration {
  id: string;
  provider: string;
  phone_number_id?: string | null;
  business_account_id?: string | null;
  webhook_verify_token_configured: boolean;
  group_access_supported: boolean;
  connection_status: WhatsAppConnectionStatus;
  last_successful_sync_at?: string | null;
  updated_at: string;
}

export interface MessageProcessingLog {
  id: string;
  whatsapp_message_id: string;
  employee_id?: string | null;
  employee?: Employee | null;
  detected_intent: string;
  extracted_time?: string | null;
  processing_status: MessageProcessingStatus;
  attendance_id?: string | null;
  leave_request_id?: string | null;
  error_details?: string | null;
  verified_by?: string | null;
  verified_at?: string | null;
  created_at: string;
  whatsapp_message?: {
    sender_phone: string;
    sender_name?: string | null;
    raw_body: string;
    received_at: string;
    is_edited_or_backdated: boolean;
  } | null;
}

export interface NotificationItem {
  id: string;
  recipient_user_id: string;
  title: string;
  message: string;
  type: string;
  reference_type?: string | null;
  reference_id?: string | null;
  is_read: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  actor_user_id?: string | null;
  actor_name: string;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface CompanySettings {
  id: string;
  company_name: string;
  logo_url?: string | null;
  timezone: string;
  working_days: string[];
  employee_id_prefix: string;
  custom_domain?: string | null;
}
