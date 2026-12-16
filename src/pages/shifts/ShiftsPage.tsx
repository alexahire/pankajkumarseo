import React, { useEffect, useState } from 'react';
import { Clock, Plus } from 'lucide-react';
import { dataService } from '../../services/dataService';
import { Shift } from '../../types/database';
import { Modal } from '../../components/ui/Modal';

export const ShiftsPage: React.FC = () => {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    code: '',
    start_time: '09:00:00',
    end_time: '17:00:00',
    grace_period_minutes: 10,
    break_duration_minutes: 60,
    half_day_threshold_minutes: 240,
  });

  const load = () => dataService.getShifts().then(setShifts);
  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await dataService.createShift({
        ...form,
        weekly_off_days: ['Sunday'],
        is_active: true,
      });
      setShowAdd(false);
      load();
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Shift Management</h1>
          <p className="text-xs text-slate-500">Configure shifts, grace periods, and break durations</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg"
        >
          <Plus className="w-4 h-4" /> Add Shift
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {shifts.map((s) => (
          <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">{s.name}</h3>
              <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[11px] font-semibold">
                {s.code}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-700">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>
                {s.start_time.slice(0, 5)} – {s.end_time.slice(0, 5)}
              </span>
            </div>
            <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
              <p>Grace Period: {s.grace_period_minutes} mins</p>
              <p>Break Duration: {s.break_duration_minutes} mins</p>
              <p>Weekly Off: {s.weekly_off_days.join(', ')}</p>
            </div>
          </div>
        ))}
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Create Shift">
        <form onSubmit={handleCreate} className="space-y-3 text-xs">
          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
              {errorMsg}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Shift Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Night Shift"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Code *</label>
              <input
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="e.g. N"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Start Time</label>
              <input
                type="time"
                value={form.start_time.slice(0, 5)}
                onChange={(e) => setForm({ ...form, start_time: `${e.target.value}:00` })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">End Time</label>
              <input
                type="time"
                value={form.end_time.slice(0, 5)}
                onChange={(e) => setForm({ ...form, end_time: `${e.target.value}:00` })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Grace Period (mins)</label>
              <input
                type="number"
                value={form.grace_period_minutes}
                onChange={(e) => setForm({ ...form, grace_period_minutes: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Break Duration (mins)</label>
              <input
                type="number"
                value={form.break_duration_minutes}
                onChange={(e) => setForm({ ...form, break_duration_minutes: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
              Create Shift
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
