import React, { useEffect, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { dataService } from '../../services/dataService';
import { LeaveRequest, LeaveStatus, LeaveType } from '../../types/database';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';

export const LeavesPage: React.FC<{ filterStatus?: LeaveStatus }> = ({ filterStatus }) => {
  const { role, employee } = useAuth();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [showApply, setShowApply] = useState(false);

  const [form, setForm] = useState({
    leave_type_id: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
    is_half_day: false,
    reason: '',
  });

  const load = async () => {
    const [reqs, types] = await Promise.all([
      dataService.getLeaveRequests(),
      dataService.getLeaveTypes(),
    ]);
    const filtered = filterStatus ? reqs.filter((r) => r.status === filterStatus) : reqs;
    setRequests(filtered);
    setLeaveTypes(types);
    if (types[0] && !form.leave_type_id) {
      setForm((f) => ({ ...f, leave_type_id: types[0].id }));
    }
  };

  useEffect(() => {
    load();
  }, [filterStatus]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    await dataService.createLeaveRequest({
      employee_id: employee?.id ?? 'emp-1',
      ...form,
    });
    setShowApply(false);
    setForm((f) => ({ ...f, reason: '' }));
    load();
  };

  const handleDecision = async (id: string, status: 'approved' | 'rejected') => {
    await dataService.updateLeaveStatus(id, status);
    load();
  };

  const canApprove = role === 'super_admin' || role === 'hr_manager';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {filterStatus ? `${filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1)} Leaves` : 'Leave Management'}
          </h1>
          <p className="text-xs text-slate-500">Review, approve, or apply for employee leave</p>
        </div>
        <button
          onClick={() => setShowApply(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg"
        >
          <Plus className="w-4 h-4" /> Apply Leave
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase">
              <th className="py-3 px-4">Employee</th>
              <th className="py-3 px-4">Leave Type</th>
              <th className="py-3 px-4">Dates</th>
              <th className="py-3 px-4">Reason</th>
              <th className="py-3 px-4">Source</th>
              <th className="py-3 px-4">Status</th>
              {canApprove && <th className="py-3 px-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {requests.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500">
                  No leave requests found.
                </td>
              </tr>
            ) : (
              requests.map((lr) => (
                <tr key={lr.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-medium text-slate-900">
                    {lr.employee?.full_name ?? 'Employee'}
                  </td>
                  <td className="py-3 px-4 text-slate-600">{lr.leave_type?.name ?? '—'}</td>
                  <td className="py-3 px-4 text-slate-600">
                    {lr.start_date} → {lr.end_date} {lr.is_half_day ? '(Half Day)' : ''}
                  </td>
                  <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{lr.reason}</td>
                  <td className="py-3 px-4 capitalize text-slate-500">{lr.source.replace('_', ' ')}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={lr.status} />
                  </td>
                  {canApprove && (
                    <td className="py-3 px-4 text-right">
                      {lr.status === 'pending' && (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleDecision(lr.id, 'approved')}
                            className="p-1.5 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            title="Approve"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDecision(lr.id, 'rejected')}
                            className="p-1.5 rounded-md bg-rose-50 text-rose-700 hover:bg-rose-100"
                            title="Reject"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal open={showApply} onClose={() => setShowApply(false)} title="Apply for Leave">
        <form onSubmit={handleApply} className="space-y-3 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Leave Type</label>
            <select
              value={form.leave_type_id}
              onChange={(e) => setForm({ ...form, leave_type_id: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            >
              {leaveTypes.map((lt) => (
                <option key={lt.id} value={lt.id}>
                  {lt.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Start Date</label>
              <input
                type="date"
                required
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">End Date</label>
              <input
                type="date"
                required
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-slate-700">
            <input
              type="checkbox"
              checked={form.is_half_day}
              onChange={(e) => setForm({ ...form, is_half_day: e.target.checked })}
            />
            Half Day Leave
          </label>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Reason *</label>
            <textarea
              required
              rows={3}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowApply(false)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
              Submit Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
