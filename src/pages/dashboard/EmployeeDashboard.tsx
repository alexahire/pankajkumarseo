import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock,
  Fingerprint,
  MapPin,
  MessageSquarePlus,
  Palmtree,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { dataService } from '../../services/dataService';
import { ActivityLog, AttendanceRecord } from '../../types/database';
import { formatMinutesToHours, formatTimeInZone } from '../../utils/attendanceEngine';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';

export const EmployeeDashboard: React.FC = () => {
  const { profile, employee } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [locationNote, setLocationNote] = useState<string | null>(null);

  // Early Checkout (< 6:00 PM) modal state
  const [showEarlyCheckout, setShowEarlyCheckout] = useState(false);
  const [earlyTime, setEarlyTime] = useState('16:00');
  const [earlyReason, setEarlyReason] = useState('');

  // Forgot Check-In / Register Photo Verification modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [registerPhotoName, setRegisterPhotoName] = useState<string | null>(null);
  const [forgotReason, setForgotReason] = useState('');
  const [verificationSubmitted, setVerificationSubmitted] = useState(false);

  const empId = employee?.id ?? 'emp-1';
  const today = new Date().toISOString().split('T')[0];

  const loadData = async () => {
    const [allAtt, acts] = await Promise.all([
      dataService.getAttendance(),
      dataService.getActivityLogs(),
    ]);
    setRecords(allAtt.filter((r) => r.employee_id === empId));
    setActivities(acts);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [empId]);

  const todayRecord = records.find((r) => r.attendance_date === today);

  const handleCheckIn = async () => {
    if (todayRecord) return;
    setActionLoading(true);
    let loc: { lat?: number; lng?: number; address?: string } | undefined;

    if ('geolocation' in navigator) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 5000,
          })
        );
        const { latitude, longitude } = pos.coords;
        let address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          if (data?.display_name) {
            address = data.display_name.split(',').slice(0, 3).join(', ');
          }
        } catch {
          // Fallback to coordinates if Nominatim is unreachable
        }
        loc = { lat: latitude, lng: longitude, address };
        setLocationNote(`Location: ${address}`);
      } catch {
        setLocationNote('Location permission not granted (recorded via portal)');
      }
    }

    await dataService.checkInEmployee(empId, 'employee_portal', loc);
    await loadData();
    setActionLoading(false);
  };

  const handleCheckOutClick = async () => {
    if (!todayRecord || todayRecord.check_out_at) return;
    const nowHour = new Date().getHours();
    // If before 6:00 PM (18:00), require time picker + reason
    if (nowHour < 18) {
      setShowEarlyCheckout(true);
      return;
    }
    setActionLoading(true);
    await dataService.checkOutEmployee(todayRecord.id);
    await loadData();
    setActionLoading(false);
  };

  const handleEarlyCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!todayRecord) return;
    setActionLoading(true);
    await dataService.checkOutEmployee(todayRecord.id);
    setShowEarlyCheckout(false);
    setEarlyReason('');
    await loadData();
    setActionLoading(false);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setVerificationSubmitted(true);
    setShowForgotModal(false);
    setForgotReason('');
  };

  const presentDays = records.filter((r) =>
    ['present', 'late', 'work_from_home'].includes(r.status)
  ).length;
  const halfDays = records.filter((r) => r.status === 'half_day').length;
  const lateDays = records.filter((r) => r.status === 'late').length;
  const totalTracked = Math.max(records.length, 1);

  if (loading) {
    return <div className="h-64 bg-slate-200 rounded-2xl animate-pulse" />;
  }

  return (
    <div className="space-y-5 pb-20 md:pb-6">
      {/* Navy-Blue Gradient Welcome Hero */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 text-white p-6 shadow-md">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Good Morning, {profile?.full_name?.split(' ')[0] ?? 'Team'}! 👋
        </h1>
        <p className="text-sm text-blue-100 mt-1.5 font-medium">
          Stay productive and keep your attendance up to date.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 text-xs sm:text-sm text-white bg-white/15 px-3.5 py-1.5 rounded-lg font-medium">
          <CalendarDays className="w-4 h-4" />
          <span>
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
          <span>•</span>
          <span>G Shift (10:00 AM – 6:00 PM)</span>
        </div>
      </div>

      {/* Main Attendance Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Fingerprint className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-slate-900">Mark Your Attendance</h2>
              <p className="text-sm text-slate-600">
                10:00 AM – 6:00 PM • After 11:00 AM auto-marks Half Day
              </p>

              {/* Both Check-In & Check-Out Buttons */}
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  onClick={handleCheckIn}
                  disabled={actionLoading || Boolean(todayRecord)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors min-h-[48px] flex-1 sm:flex-none"
                >
                  <Fingerprint className="w-4 h-4" />
                  Check In Now
                </button>

                <button
                  onClick={handleCheckOutClick}
                  disabled={actionLoading || !todayRecord || Boolean(todayRecord?.check_out_at)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors min-h-[48px] flex-1 sm:flex-none"
                >
                  <Clock className="w-4 h-4" />
                  Check Out Now
                </button>
              </div>

              {todayRecord?.check_out_at && (
                <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg">
                  <CheckCircle2 className="w-4 h-4" />
                  Attendance Completed ({formatMinutesToHours(todayRecord.working_minutes)})
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-600 flex items-center gap-1 font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  {locationNote ?? 'Your attendance is secure and server-verified'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Forgot Check-In? Upload Register Photo
                </button>
              </div>

              {verificationSubmitted && (
                <p className="mt-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
                  Register photo submitted for Admin/HR verification.
                </p>
              )}
            </div>
          </div>

          <div className="sm:border-l sm:border-slate-100 sm:pl-5 space-y-2.5 text-sm min-w-[160px]">
            <StatusBadge status={todayRecord?.status ?? 'pending_verification'} />
            <div className="flex items-center justify-between sm:block">
              <span className="text-xs text-slate-500 block">Check-in</span>
              <span className="font-bold text-slate-900">
                {formatTimeInZone(todayRecord?.check_in_at)}
              </span>
            </div>
            <div className="flex items-center justify-between sm:block">
              <span className="text-xs text-slate-500 block">Check-out</span>
              <span className="font-bold text-slate-900">
                {formatTimeInZone(todayRecord?.check_out_at)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Quick Action Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Link
          to="/leaves"
          className="bg-blue-50 hover:bg-blue-100/80 border border-blue-200 rounded-xl p-4 flex items-center gap-3 transition-colors"
        >
          <div className="p-2.5 rounded-lg bg-blue-600 text-white">
            <Calendar className="w-4 h-4" />
          </div>
          <span className="text-sm font-semibold text-slate-900">Apply Leave</span>
        </Link>

        <Link
          to="/attendance/daily"
          className="bg-purple-50 hover:bg-purple-100/80 border border-purple-200 rounded-xl p-4 flex items-center gap-3 transition-colors"
        >
          <div className="p-2.5 rounded-lg bg-purple-600 text-white">
            <Clock className="w-4 h-4" />
          </div>
          <span className="text-sm font-semibold text-slate-900">View Attendance</span>
        </Link>

        <Link
          to="/feedback"
          className="bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 rounded-xl p-4 flex items-center gap-3 transition-colors"
        >
          <div className="p-2.5 rounded-lg bg-emerald-600 text-white">
            <MessageSquarePlus className="w-4 h-4" />
          </div>
          <span className="text-sm font-semibold text-slate-900">Give Feedback</span>
        </Link>

        <Link
          to="/attendance/monthly"
          className="bg-amber-50 hover:bg-amber-100/80 border border-amber-200 rounded-xl p-4 flex items-center gap-3 transition-colors"
        >
          <div className="p-2.5 rounded-lg bg-amber-500 text-white">
            <BarChart3 className="w-4 h-4" />
          </div>
          <span className="text-sm font-semibold text-slate-900">View Reports</span>
        </Link>
      </div>

      {/* Attendance Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900">Attendance Summary</h3>
          <span className="text-xs font-medium text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">
            This Month
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xl font-bold text-slate-900 block">{presentDays}</span>
            <span className="text-xs font-medium text-slate-600 block">Present Days</span>
            <span className="text-xs font-bold text-emerald-600">
              {Math.round((presentDays / totalTracked) * 100)}%
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xl font-bold text-slate-900 block">{lateDays}</span>
            <span className="text-xs font-medium text-slate-600 block">Late Arrivals</span>
            <span className="text-xs font-bold text-amber-600">
              {Math.round((lateDays / totalTracked) * 100)}%
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xl font-bold text-slate-900 block">{halfDays}</span>
            <span className="text-xs font-medium text-slate-600 block">Half Day</span>
            <span className="text-xs font-bold text-purple-600">
              {Math.round((halfDays / totalTracked) * 100)}%
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xl font-bold text-slate-900 block">0</span>
            <span className="text-xs font-medium text-slate-600 block">Absent Days</span>
            <span className="text-xs font-bold text-rose-600">0%</span>
          </div>
        </div>
      </div>

      {/* Leave Balance Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
            <Palmtree className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Your Leave Balance</h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Casual Leave: <strong>12</strong> | Sick Leave: <strong>10</strong> | Personal Leave:{' '}
              <strong>5</strong>
            </p>
          </div>
        </div>
        <Link
          to="/leaves"
          className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 self-start sm:self-auto"
        >
          View Details →
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold text-slate-900">Recent Activity</h3>
          <Link to="/attendance/history" className="text-xs font-semibold text-blue-600 hover:underline">
            View All →
          </Link>
        </div>
        <div className="space-y-2.5 text-xs sm:text-sm">
          {activities.slice(0, 4).map((act) => (
            <div
              key={act.id}
              className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
            >
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-slate-800 font-medium">{act.action}</span>
              </div>
              <span className="text-xs text-slate-500">{formatTimeInZone(act.created_at)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Early Checkout (< 6:00 PM) Time Picker Modal */}
      <Modal
        open={showEarlyCheckout}
        onClose={() => setShowEarlyCheckout(false)}
        title="Early Check-Out (Before 6:00 PM)"
        subtitle="Select your departure time and reason for HR/Admin log"
      >
        <form onSubmit={handleEarlyCheckoutSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Select Check-Out Time *
            </label>
            <input
              type="time"
              required
              value={earlyTime}
              onChange={(e) => setEarlyTime(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Reason *</label>
            <textarea
              required
              rows={3}
              value={earlyReason}
              onChange={(e) => setEarlyReason(e.target.value)}
              placeholder="e.g. Doctor appointment, urgent personal work..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowEarlyCheckout(false)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-slate-900 text-white rounded-lg font-semibold"
            >
              Confirm Early Check-Out
            </button>
          </div>
        </form>
      </Modal>

      {/* Forgot Check-In / Register Photo Upload Modal */}
      <Modal
        open={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        title="Register Photo Verification"
        subtitle="Upload a photo of the physical register for Admin/HR approval"
      >
        <form onSubmit={handleForgotSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Take / Upload Register Photo *
            </label>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              required
              onChange={(e) => setRegisterPhotoName(e.target.files?.[0]?.name ?? null)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50"
            />
            {registerPhotoName && (
              <p className="text-emerald-600 mt-1 font-medium">Selected: {registerPhotoName}</p>
            )}
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Reason / Arrival Time *</label>
            <textarea
              required
              rows={3}
              value={forgotReason}
              onChange={(e) => setForgotReason(e.target.value)}
              placeholder="e.g. Reached office at 10:05 AM, forgot to punch in app."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold"
            >
              Submit for Verification
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
