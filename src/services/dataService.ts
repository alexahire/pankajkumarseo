import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  ActivityLog,
  AttendanceRecord,
  AttendanceRules,
  CompanySettings,
  Department,
  Employee,
  LeaveRequest,
  LeaveType,
  MessageProcessingLog,
  NotificationItem,
  Shift,
  WhatsAppIntegration,
} from '../types/database';
import { calculateAttendanceMetrics } from '../utils/attendanceEngine';

const todayStr = new Date().toISOString().split('T')[0];

// Demo-only in-memory store (used ONLY when Supabase env vars are not configured)
const demoStore = {
  departments: [
    { id: 'dept-1', name: 'Engineering', code: 'ENG', description: 'Software & Platform', created_at: todayStr },
    { id: 'dept-2', name: 'Human Resources', code: 'HR', description: 'People Operations', created_at: todayStr },
    { id: 'dept-3', name: 'Operations', code: 'OPS', description: 'Business Operations', created_at: todayStr },
    { id: 'dept-4', name: 'Sales & Marketing', code: 'SLS', description: 'Growth & Partnerships', created_at: todayStr },
  ] as Department[],
  shifts: [
    {
      id: 'shift-g',
      name: 'G Shift (General)',
      code: 'G',
      start_time: '10:00:00',
      end_time: '18:00:00',
      grace_period_minutes: 10,
      break_duration_minutes: 60,
      half_day_threshold_minutes: 240,
      weekly_off_days: ['Sunday'],
      is_active: true,
    },
    {
      id: 'shift-a',
      name: 'A Shift (Morning)',
      code: 'A',
      start_time: '06:00:00',
      end_time: '14:00:00',
      grace_period_minutes: 10,
      break_duration_minutes: 45,
      half_day_threshold_minutes: 240,
      weekly_off_days: ['Sunday'],
      is_active: true,
    },
    {
      id: 'shift-b',
      name: 'B Shift (Afternoon)',
      code: 'B',
      start_time: '14:00:00',
      end_time: '22:00:00',
      grace_period_minutes: 10,
      break_duration_minutes: 45,
      half_day_threshold_minutes: 240,
      weekly_off_days: ['Sunday'],
      is_active: true,
    },
  ] as Shift[],
  employees: [
    {
      id: 'emp-1',
      employee_code: 'EMP-001',
      user_id: 'demo-emp-user-id',
      full_name: 'Rohan Verma',
      email: 'rohan.verma@workforcehub.in',
      phone: '+91 98765 43210',
      whatsapp_number: '919876543210',
      department_id: 'dept-1',
      designation: 'Senior Frontend Engineer',
      joining_date: '2024-03-15',
      employment_status: 'active',
      default_shift_id: 'shift-g',
      created_at: todayStr,
      updated_at: todayStr,
    },
    {
      id: 'emp-2',
      employee_code: 'EMP-002',
      full_name: 'Ananya Gupta',
      email: 'ananya.gupta@workforcehub.in',
      phone: '+91 98111 22334',
      whatsapp_number: '919811122334',
      department_id: 'dept-2',
      designation: 'HR Specialist',
      joining_date: '2023-11-01',
      employment_status: 'active',
      default_shift_id: 'shift-g',
      created_at: todayStr,
      updated_at: todayStr,
    },
    {
      id: 'emp-3',
      employee_code: 'EMP-003',
      full_name: 'Vikram Singh',
      email: 'vikram.singh@workforcehub.in',
      phone: '+91 99001 11223',
      whatsapp_number: '919900111223',
      department_id: 'dept-3',
      designation: 'Operations Lead',
      joining_date: '2024-01-10',
      employment_status: 'active',
      default_shift_id: 'shift-a',
      created_at: todayStr,
      updated_at: todayStr,
    },
    {
      id: 'emp-4',
      employee_code: 'EMP-004',
      full_name: 'Meera Kapoor',
      email: 'meera.kapoor@workforcehub.in',
      phone: '+91 98222 33445',
      whatsapp_number: '919822233445',
      department_id: 'dept-4',
      designation: 'Account Executive',
      joining_date: '2025-02-01',
      employment_status: 'active',
      default_shift_id: 'shift-g',
      created_at: todayStr,
      updated_at: todayStr,
    },
  ] as Employee[],
  attendance: [
    {
      id: 'att-1',
      employee_id: 'emp-1',
      attendance_date: todayStr,
      shift_id: 'shift-g',
      check_in_at: `${todayStr}T04:35:00.000Z`, // 10:05 AM IST
      check_out_at: null,
      working_minutes: 0,
      break_minutes: 0,
      late_minutes: 0,
      early_departure_minutes: 0,
      status: 'present',
      source: 'whatsapp',
      verification_status: 'verified',
      created_at: todayStr,
      updated_at: todayStr,
    },
    {
      id: 'att-2',
      employee_id: 'emp-2',
      attendance_date: todayStr,
      shift_id: 'shift-g',
      check_in_at: `${todayStr}T04:55:00.000Z`, // 10:25 AM IST
      check_out_at: null,
      working_minutes: 0,
      break_minutes: 0,
      late_minutes: 25,
      early_departure_minutes: 0,
      status: 'late',
      source: 'employee_portal',
      verification_status: 'verified',
      created_at: todayStr,
      updated_at: todayStr,
    },
    {
      id: 'att-3',
      employee_id: 'emp-3',
      attendance_date: todayStr,
      shift_id: 'shift-a',
      check_in_at: `${todayStr}T00:30:00.000Z`, // 06:00 AM IST
      check_out_at: `${todayStr}T08:30:00.000Z`, // 02:00 PM IST
      working_minutes: 435,
      break_minutes: 45,
      late_minutes: 0,
      early_departure_minutes: 0,
      status: 'present',
      source: 'whatsapp',
      verification_status: 'verified',
      created_at: todayStr,
      updated_at: todayStr,
    },
  ] as AttendanceRecord[],
  leaveTypes: [
    { id: 'lt-1', name: 'Casual Leave', code: 'CL', default_days_per_year: 12, is_paid: true, requires_approval: true },
    { id: 'lt-2', name: 'Sick Leave', code: 'SL', default_days_per_year: 10, is_paid: true, requires_approval: true },
    { id: 'lt-3', name: 'Personal Leave', code: 'PL', default_days_per_year: 5, is_paid: true, requires_approval: true },
    { id: 'lt-4', name: 'Unpaid Leave', code: 'LWP', default_days_per_year: 30, is_paid: false, requires_approval: true },
    { id: 'lt-5', name: 'Emergency Leave', code: 'EL', default_days_per_year: 5, is_paid: true, requires_approval: true },
  ] as LeaveType[],
  leaveRequests: [
    {
      id: 'lr-1',
      employee_id: 'emp-4',
      leave_type_id: 'lt-1',
      start_date: todayStr,
      end_date: todayStr,
      is_half_day: false,
      reason: 'Family function in Jaipur',
      status: 'pending',
      source: 'whatsapp',
      created_at: todayStr,
    },
  ] as LeaveRequest[],
  whatsappIntegration: {
    id: 'wa-1',
    provider: 'meta_cloud_api',
    phone_number_id: null,
    business_account_id: null,
    webhook_verify_token_configured: false,
    group_access_supported: false,
    connection_status: 'disconnected',
    last_successful_sync_at: null,
    updated_at: todayStr,
  } as WhatsAppIntegration,
  messageLogs: [
    {
      id: 'ml-1',
      whatsapp_message_id: 'wm-1',
      employee_id: 'emp-1',
      detected_intent: 'login',
      extracted_time: '10:05',
      processing_status: 'processed',
      attendance_id: 'att-1',
      created_at: `${todayStr}T04:35:00.000Z`,
      whatsapp_message: {
        sender_phone: '919876543210',
        sender_name: 'Rohan Verma',
        raw_body: 'Login 10:05 AM',
        received_at: `${todayStr}T04:35:00.000Z`,
        is_edited_or_backdated: false,
      },
    },
    {
      id: 'ml-2',
      whatsapp_message_id: 'wm-2',
      employee_id: null,
      detected_intent: 'login',
      extracted_time: '10:12',
      processing_status: 'unmatched',
      error_details: 'Phone number 919999888877 is not mapped to any active employee.',
      created_at: `${todayStr}T04:42:00.000Z`,
      whatsapp_message: {
        sender_phone: '919999888877',
        sender_name: 'Unknown Sender',
        raw_body: 'Reached Office 10:12 AM',
        received_at: `${todayStr}T04:42:00.000Z`,
        is_edited_or_backdated: false,
      },
    },
  ] as MessageProcessingLog[],
  notifications: [
    {
      id: 'notif-1',
      recipient_user_id: 'demo-admin-id',
      title: 'Unmatched WhatsApp Message',
      message: 'Received "Reached Office 10:12 AM" from unmapped number 919999888877.',
      type: 'warning',
      reference_type: 'message_processing_log',
      reference_id: 'ml-2',
      is_read: false,
      created_at: `${todayStr}T04:42:00.000Z`,
    },
    {
      id: 'notif-2',
      recipient_user_id: 'demo-admin-id',
      title: 'New Leave Request',
      message: 'Meera Kapoor requested Casual Leave for today.',
      type: 'info',
      reference_type: 'leave_request',
      reference_id: 'lr-1',
      is_read: false,
      created_at: `${todayStr}T04:00:00.000Z`,
    },
  ] as NotificationItem[],
  activityLogs: [
    {
      id: 'act-1',
      actor_name: 'Rohan Verma',
      action: 'Checked in via WhatsApp',
      entity_type: 'attendance',
      entity_id: 'att-1',
      created_at: `${todayStr}T04:35:00.000Z`,
    },
    {
      id: 'act-2',
      actor_name: 'Meera Kapoor',
      action: 'Submitted leave request',
      entity_type: 'leave_request',
      entity_id: 'lr-1',
      created_at: `${todayStr}T04:00:00.000Z`,
    },
  ] as ActivityLog[],
  attendanceRules: {
    id: 'rules-1',
    office_start_time: '10:00:00',
    office_end_time: '18:00:00',
    grace_period_minutes: 10,
    break_duration_minutes: 60,
    half_day_threshold_minutes: 240,
    allow_good_morning_checkin: false,
    auto_flag_missing_checkout: true,
    timezone: 'Asia/Kolkata',
  } as AttendanceRules,
  companySettings: {
    id: 'cs-1',
    company_name: 'WorkforceHub',
    timezone: 'Asia/Kolkata',
    working_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    employee_id_prefix: 'EMP',
    custom_domain: 'attendance.yourdomain.com',
  } as CompanySettings,
};

function enrichEmployee(emp: Employee): Employee {
  return {
    ...emp,
    department: demoStore.departments.find((d) => d.id === emp.department_id) ?? null,
    default_shift: demoStore.shifts.find((s) => s.id === emp.default_shift_id) ?? null,
  };
}

export const dataService = {
  isDemo: () => !isSupabaseConfigured || import.meta.env.VITE_ENABLE_DEMO_MODE === 'true',

  async getDepartments(): Promise<Department[]> {
    if (!this.isDemo()) {
      const { data } = await supabase.from('departments').select('*').order('name');
      return (data as Department[]) ?? [];
    }
    return [...demoStore.departments];
  },

  async createDepartment(payload: { name: string; code: string; description?: string }): Promise<Department> {
    if (!this.isDemo()) {
      const { data, error } = await supabase.from('departments').insert(payload).select().single();
      if (error) throw error;
      return data as Department;
    }
    const created: Department = {
      id: `dept-${Date.now()}`,
      name: payload.name,
      code: payload.code.toUpperCase(),
      description: payload.description,
      created_at: new Date().toISOString(),
    };
    demoStore.departments.push(created);
    return created;
  },

  async getShifts(): Promise<Shift[]> {
    if (!this.isDemo()) {
      const { data } = await supabase.from('shifts').select('*').order('name');
      return (data as Shift[]) ?? [];
    }
    return [...demoStore.shifts];
  },

  async createShift(payload: Omit<Shift, 'id'>): Promise<Shift> {
    if (!this.isDemo()) {
      const { data, error } = await supabase.from('shifts').insert(payload).select().single();
      if (error) throw error;
      return data as Shift;
    }
    const created: Shift = { ...payload, id: `shift-${Date.now()}` };
    demoStore.shifts.push(created);
    return created;
  },

  async getEmployees(): Promise<Employee[]> {
    if (!this.isDemo()) {
      const { data, error } = await supabase
        .from('employees')
        .select('*, department:departments(*), default_shift:shifts(*)')
        .order('employee_code');
      if (error) {
        console.error('getEmployees error:', error.message);
        const { data: plain } = await supabase.from('employees').select('*').order('employee_code');
        return (plain as Employee[]) ?? [];
      }
      return (data as Employee[]) ?? [];
    }
    return demoStore.employees.map(enrichEmployee);
  },

  async createEmployee(
    payload: Omit<Employee, 'id' | 'created_at' | 'updated_at' | 'department' | 'default_shift'>
  ): Promise<Employee> {
    if (!this.isDemo()) {
      const { data, error } = await supabase
        .from('employees')
        .insert(payload)
        .select('*, department:departments(*), default_shift:shifts(*)')
        .single();
      if (error) throw error;
      return data as Employee;
    }
    const created: Employee = {
      ...payload,
      id: `emp-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    demoStore.employees.push(created);
    demoStore.activityLogs.unshift({
      id: `act-${Date.now()}`,
      actor_name: 'Admin',
      action: `Added employee ${created.full_name} (${created.employee_code})`,
      entity_type: 'employee',
      entity_id: created.id,
      created_at: new Date().toISOString(),
    });
    return enrichEmployee(created);
  },

  async updateEmployeeStatus(id: string, status: Employee['employment_status']): Promise<void> {
    if (!this.isDemo()) {
      const { error } = await supabase.from('employees').update({ employment_status: status }).eq('id', id);
      if (error) throw error;
      return;
    }
    const emp = demoStore.employees.find((e) => e.id === id);
    if (emp) {
      emp.employment_status = status;
      emp.updated_at = new Date().toISOString();
    }
  },

  async getAttendance(date?: string): Promise<AttendanceRecord[]> {
    if (!this.isDemo()) {
      let query = supabase
        .from('attendance')
        .select('*, employee:employees(*, department:departments(*)), shift:shifts(*)')
        .order('created_at', { ascending: false });
      if (date) query = query.eq('attendance_date', date);
      const { data } = await query;
      return (data as AttendanceRecord[]) ?? [];
    }
    const list = date
      ? demoStore.attendance.filter((a) => a.attendance_date === date)
      : demoStore.attendance;
    return list.map((a) => ({
      ...a,
      employee: demoStore.employees.find((e) => e.id === a.employee_id)
        ? enrichEmployee(demoStore.employees.find((e) => e.id === a.employee_id)!)
        : null,
      shift: demoStore.shifts.find((s) => s.id === a.shift_id) ?? null,
    }));
  },

  async checkInEmployee(
    employeeId: string,
    source: AttendanceRecord['source'] = 'employee_portal',
    location?: { lat?: number; lng?: number; address?: string }
  ): Promise<AttendanceRecord> {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];

    if (!this.isDemo()) {
      const { data: emp } = await supabase
        .from('employees')
        .select('*, default_shift:shifts(*)')
        .eq('id', employeeId)
        .single();
      const shift = emp?.default_shift;
      const metrics = calculateAttendanceMetrics({
        checkInAt: now,
        checkOutAt: null,
        shift: shift ?? demoStore.shifts[0],
        attendanceDate: dateStr,
      });
      const { data, error } = await supabase
        .from('attendance')
        .insert({
          employee_id: employeeId,
          attendance_date: dateStr,
          shift_id: shift?.id ?? null,
          check_in_at: now.toISOString(),
          late_minutes: metrics.lateMinutes,
          status: metrics.status,
          source,
          verification_status: 'verified',
        })
        .select()
        .single();
      if (error) throw error;
      return data as AttendanceRecord;
    }

    const emp = demoStore.employees.find((e) => e.id === employeeId);
    const shift = demoStore.shifts.find((s) => s.id === emp?.default_shift_id) ?? demoStore.shifts[0];
    const metrics = calculateAttendanceMetrics({
      checkInAt: now,
      checkOutAt: null,
      shift,
      attendanceDate: dateStr,
    });
    const record: AttendanceRecord = {
      id: `att-${Date.now()}`,
      employee_id: employeeId,
      attendance_date: dateStr,
      shift_id: shift.id,
      check_in_at: now.toISOString(),
      check_out_at: null,
      working_minutes: 0,
      break_minutes: 0,
      late_minutes: metrics.lateMinutes,
      early_departure_minutes: 0,
      status: metrics.status,
      source,
      verification_status: 'verified',
      notes: location?.address ? `Location: ${location.address}` : undefined,
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };
    demoStore.attendance.unshift(record);
    return record;
  },

  async checkOutEmployee(attendanceId: string): Promise<AttendanceRecord | null> {
    const now = new Date();
    if (!this.isDemo()) {
      const { data: existing } = await supabase
        .from('attendance')
        .select('*, shift:shifts(*)')
        .eq('id', attendanceId)
        .single();
      if (!existing) return null;
      const metrics = calculateAttendanceMetrics({
        checkInAt: existing.check_in_at,
        checkOutAt: now,
        shift: existing.shift ?? demoStore.shifts[0],
        attendanceDate: existing.attendance_date,
      });
      const { data, error } = await supabase
        .from('attendance')
        .update({
          check_out_at: now.toISOString(),
          working_minutes: metrics.workingMinutes,
          break_minutes: metrics.breakMinutes,
          early_departure_minutes: metrics.earlyDepartureMinutes,
          status: metrics.status,
        })
        .eq('id', attendanceId)
        .select()
        .single();
      if (error) throw error;
      return data as AttendanceRecord;
    }

    const rec = demoStore.attendance.find((a) => a.id === attendanceId);
    if (!rec) return null;
    const shift = demoStore.shifts.find((s) => s.id === rec.shift_id) ?? demoStore.shifts[0];
    const metrics = calculateAttendanceMetrics({
      checkInAt: rec.check_in_at ?? null,
      checkOutAt: now,
      shift,
      attendanceDate: rec.attendance_date,
    });
    rec.check_out_at = now.toISOString();
    rec.working_minutes = metrics.workingMinutes;
    rec.break_minutes = metrics.breakMinutes;
    rec.early_departure_minutes = metrics.earlyDepartureMinutes;
    rec.status = metrics.status;
    rec.updated_at = now.toISOString();
    return rec;
  },

  async getLeaveTypes(): Promise<LeaveType[]> {
    if (!this.isDemo()) {
      const { data } = await supabase.from('leave_types').select('*').order('name');
      return (data as LeaveType[]) ?? [];
    }
    return [...demoStore.leaveTypes];
  },

  async getLeaveRequests(): Promise<LeaveRequest[]> {
    if (!this.isDemo()) {
      const { data } = await supabase
        .from('leave_requests')
        .select('*, employee:employees(*, department:departments(*)), leave_type:leave_types(*)')
        .order('created_at', { ascending: false });
      return (data as LeaveRequest[]) ?? [];
    }
    return demoStore.leaveRequests.map((lr) => ({
      ...lr,
      employee: demoStore.employees.find((e) => e.id === lr.employee_id)
        ? enrichEmployee(demoStore.employees.find((e) => e.id === lr.employee_id)!)
        : null,
      leave_type: demoStore.leaveTypes.find((lt) => lt.id === lr.leave_type_id) ?? null,
    }));
  },

  async createLeaveRequest(payload: {
    employee_id: string;
    leave_type_id: string;
    start_date: string;
    end_date: string;
    is_half_day: boolean;
    reason: string;
  }): Promise<LeaveRequest> {
    if (!this.isDemo()) {
      const { data, error } = await supabase
        .from('leave_requests')
        .insert({ ...payload, status: 'pending', source: 'employee_portal' })
        .select()
        .single();
      if (error) throw error;
      return data as LeaveRequest;
    }
    const created: LeaveRequest = {
      ...payload,
      id: `lr-${Date.now()}`,
      status: 'pending',
      source: 'employee_portal',
      created_at: new Date().toISOString(),
    };
    demoStore.leaveRequests.unshift(created);
    return created;
  },

  async updateLeaveStatus(
    id: string,
    status: 'approved' | 'rejected' | 'cancelled',
    remarks?: string
  ): Promise<void> {
    if (!this.isDemo()) {
      const { error } = await supabase
        .from('leave_requests')
        .update({ status, reviewer_remarks: remarks, reviewed_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
      return;
    }
    const lr = demoStore.leaveRequests.find((r) => r.id === id);
    if (lr) {
      lr.status = status;
      lr.reviewer_remarks = remarks;
      lr.reviewed_at = new Date().toISOString();
    }
  },

  async getWhatsAppIntegration(): Promise<WhatsAppIntegration> {
    if (!this.isDemo()) {
      const { data } = await supabase.from('whatsapp_integrations').select('*').limit(1).single();
      return data as WhatsAppIntegration;
    }
    return { ...demoStore.whatsappIntegration };
  },

  async getMessageProcessingLogs(): Promise<MessageProcessingLog[]> {
    if (!this.isDemo()) {
      const { data } = await supabase
        .from('message_processing_logs')
        .select('*, employee:employees(*), whatsapp_message:whatsapp_messages(*)')
        .order('created_at', { ascending: false });
      return (data as MessageProcessingLog[]) ?? [];
    }
    return demoStore.messageLogs.map((ml) => ({
      ...ml,
      employee: ml.employee_id
        ? demoStore.employees.find((e) => e.id === ml.employee_id) ?? null
        : null,
    }));
  },

  async getNotifications(): Promise<NotificationItem[]> {
    if (!this.isDemo()) {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      return (data as NotificationItem[]) ?? [];
    }
    return [...demoStore.notifications];
  },

  async markNotificationRead(id: string): Promise<void> {
    if (!this.isDemo()) {
      await supabase.from('notifications').update({ is_read: true }).eq('id', id);
      return;
    }
    const n = demoStore.notifications.find((item) => item.id === id);
    if (n) n.is_read = true;
  },

  async getActivityLogs(): Promise<ActivityLog[]> {
    if (!this.isDemo()) {
      const { data } = await supabase
        .from('activity_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      return (data as ActivityLog[]) ?? [];
    }
    return [...demoStore.activityLogs];
  },

  async getAttendanceRules(): Promise<AttendanceRules> {
    if (!this.isDemo()) {
      const { data } = await supabase.from('attendance_rules').select('*').limit(1).single();
      return data as AttendanceRules;
    }
    return { ...demoStore.attendanceRules };
  },

  async updateAttendanceRules(updates: Partial<AttendanceRules>): Promise<void> {
    if (!this.isDemo()) {
      await supabase.from('attendance_rules').update(updates).eq('id', updates.id);
      return;
    }
    demoStore.attendanceRules = { ...demoStore.attendanceRules, ...updates };
  },

  async getCompanySettings(): Promise<CompanySettings> {
    if (!this.isDemo()) {
      const { data } = await supabase.from('company_settings').select('*').limit(1).single();
      return data as CompanySettings;
    }
    return { ...demoStore.companySettings };
  },

  async updateCompanySettings(updates: Partial<CompanySettings>): Promise<void> {
    if (!this.isDemo()) {
      await supabase.from('company_settings').update(updates).eq('id', updates.id);
      return;
    }
    demoStore.companySettings = { ...demoStore.companySettings, ...updates };
  },
};
