import { describe, expect, it } from 'vitest';
import { calculateAttendanceMetrics, combineDateAndTime, formatMinutesToHours } from '../attendanceEngine';

const gShift = {
  start_time: '10:00:00',
  end_time: '18:00:00',
  grace_period_minutes: 10,
  break_duration_minutes: 60,
  half_day_threshold_minutes: 240,
};

describe('attendanceEngine', () => {
  it('marks on-time check-in within grace period as present', () => {
    const checkIn = combineDateAndTime('2026-12-15', '10:05:00');
    const checkOut = combineDateAndTime('2026-12-15', '18:00:00');
    const res = calculateAttendanceMetrics({
      checkInAt: checkIn,
      checkOutAt: checkOut,
      shift: gShift,
      attendanceDate: '2026-12-15',
    });
    expect(res.status).toBe('present');
    expect(res.lateMinutes).toBe(0);
    expect(res.workingMinutes).toBe(415); // 475 gross - 60 break
  });

  it('calculates late minutes when beyond grace period', () => {
    const checkIn = combineDateAndTime('2026-12-15', '10:25:00');
    const res = calculateAttendanceMetrics({
      checkInAt: checkIn,
      checkOutAt: null,
      shift: gShift,
      attendanceDate: '2026-12-15',
    });
    expect(res.status).toBe('late');
    expect(res.lateMinutes).toBe(25);
  });

  it('marks half_day when working minutes are below threshold', () => {
    const checkIn = combineDateAndTime('2026-12-15', '10:00:00');
    const checkOut = combineDateAndTime('2026-12-15', '13:30:00');
    const res = calculateAttendanceMetrics({
      checkInAt: checkIn,
      checkOutAt: checkOut,
      shift: gShift,
      attendanceDate: '2026-12-15',
    });
    expect(res.status).toBe('half_day');
    expect(res.workingMinutes).toBe(150); // 210 - 60
  });

  it('formats minutes to hours', () => {
    expect(formatMinutesToHours(495)).toBe('8h 15m');
    expect(formatMinutesToHours(0)).toBe('0h 0m');
  });
});
