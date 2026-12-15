import { AttendanceStatus, Shift } from '../types/database';

export interface AttendanceCalculationInput {
  checkInAt: string | Date | null;
  checkOutAt: string | Date | null;
  shift: Pick<
    Shift,
    'start_time' | 'end_time' | 'grace_period_minutes' | 'break_duration_minutes' | 'half_day_threshold_minutes'
  >;
  attendanceDate: string; // YYYY-MM-DD
  timezone?: string;
  isWorkFromHome?: boolean;
}

export interface AttendanceCalculationResult {
  workingMinutes: number;
  breakMinutes: number;
  lateMinutes: number;
  earlyDepartureMinutes: number;
  status: AttendanceStatus;
}

/**
 * Parses a TIME string ("HH:MM:SS" or "HH:MM") on a given YYYY-MM-DD date in local/target offset.
 * For pure calculation consistency, we construct a Date in the specified date's local time.
 */
export function combineDateAndTime(dateStr: string, timeStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hours, minutes, seconds = 0] = timeStr.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes, seconds, 0);
}

/**
 * Calculates working hours, late minutes, early departure minutes, and attendance status
 * strictly from the employee's assigned shift rules.
 * Formula: Working Minutes = (Check-out - Check-in) - Approved Break Duration (clamped >= 0).
 */
export function calculateAttendanceMetrics(
  input: AttendanceCalculationInput
): AttendanceCalculationResult {
  const { checkInAt, checkOutAt, shift, attendanceDate, isWorkFromHome } = input;

  if (!checkInAt) {
    return {
      workingMinutes: 0,
      breakMinutes: 0,
      lateMinutes: 0,
      earlyDepartureMinutes: 0,
      status: 'pending_verification',
    };
  }

  const checkIn = typeof checkInAt === 'string' ? new Date(checkInAt) : checkInAt;
  const shiftStart = combineDateAndTime(attendanceDate, shift.start_time);
  const shiftEnd = combineDateAndTime(attendanceDate, shift.end_time);

  // Handle overnight shifts (e.g., 22:00 to 06:00)
  if (shiftEnd <= shiftStart) {
    shiftEnd.setDate(shiftEnd.getDate() + 1);
  }

  const diffFromStartMinutes = Math.floor((checkIn.getTime() - shiftStart.getTime()) / 60000);
  const lateMinutes = diffFromStartMinutes > shift.grace_period_minutes ? diffFromStartMinutes : 0;

  let workingMinutes = 0;
  let earlyDepartureMinutes = 0;
  let breakMinutes = 0;

  if (checkOutAt) {
    const checkOut = typeof checkOutAt === 'string' ? new Date(checkOutAt) : checkOutAt;
    const grossMinutes = Math.max(0, Math.floor((checkOut.getTime() - checkIn.getTime()) / 60000));

    // Only deduct break if employee worked longer than the break duration
    breakMinutes = grossMinutes > shift.break_duration_minutes ? shift.break_duration_minutes : 0;
    workingMinutes = Math.max(0, grossMinutes - breakMinutes);

    const diffBeforeEnd = Math.floor((shiftEnd.getTime() - checkOut.getTime()) / 60000);
    earlyDepartureMinutes = diffBeforeEnd > 0 ? diffBeforeEnd : 0;
  }

  let status: AttendanceStatus = 'present';
  if (isWorkFromHome) {
    status = 'work_from_home';
  } else if (diffFromStartMinutes > 60) {
    // Checking in after 11:00 AM on a 10:00 AM shift automatically marks Half Day
    status = 'half_day';
  } else if (checkOutAt && workingMinutes < shift.half_day_threshold_minutes) {
    status = 'half_day';
  } else if (lateMinutes > 0) {
    status = 'late';
  }

  return {
    workingMinutes,
    breakMinutes,
    lateMinutes,
    earlyDepartureMinutes,
    status,
  };
}

export function formatMinutesToHours(totalMinutes: number): string {
  if (!totalMinutes || totalMinutes <= 0) return '0h 0m';
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${hours}h ${mins}m`;
}

export function formatTimeInZone(isoString: string | null | undefined, timezone = 'Asia/Kolkata'): string {
  if (!isoString) return '—';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: timezone,
    }).format(new Date(isoString));
  } catch {
    return '—';
  }
}
