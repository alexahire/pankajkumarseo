import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { dataService } from '../../services/dataService';
import { AttendanceRules, CompanySettings } from '../../types/database';

export const SettingsPage: React.FC = () => {
  const [company, setCompany] = useState<CompanySettings | null>(null);
  const [rules, setRules] = useState<AttendanceRules | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([dataService.getCompanySettings(), dataService.getAttendanceRules()]).then(
      ([cs, ar]) => {
        setCompany(cs);
        setRules(ar);
      }
    );
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (company) await dataService.updateCompanySettings(company);
    if (rules) await dataService.updateAttendanceRules(rules);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (!company || !rules) return null;

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Settings</h1>
          <p className="text-xs text-slate-500">Configure company profile, timezone, and attendance rules</p>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg"
        >
          <Save className="w-4 h-4" /> Save Changes
        </button>
      </div>

      {saved && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          Settings saved successfully.
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4 text-xs">
        <h2 className="text-sm font-semibold text-slate-900">Company Profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Company Name</label>
            <input
              value={company.company_name}
              onChange={(e) => setCompany({ ...company, company_name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Timezone</label>
            <input
              value={company.timezone}
              onChange={(e) => setCompany({ ...company, timezone: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Employee ID Prefix</label>
            <input
              value={company.employee_id_prefix}
              onChange={(e) => setCompany({ ...company, employee_id_prefix: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Custom Subdomain</label>
            <input
              value={company.custom_domain ?? ''}
              onChange={(e) => setCompany({ ...company, custom_domain: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4 text-xs">
        <h2 className="text-sm font-semibold text-slate-900">Default Attendance Rules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Office Start Time</label>
            <input
              type="time"
              value={rules.office_start_time.slice(0, 5)}
              onChange={(e) => setRules({ ...rules, office_start_time: `${e.target.value}:00` })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Office End Time</label>
            <input
              type="time"
              value={rules.office_end_time.slice(0, 5)}
              onChange={(e) => setRules({ ...rules, office_end_time: `${e.target.value}:00` })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Grace Period (minutes)</label>
            <input
              type="number"
              value={rules.grace_period_minutes}
              onChange={(e) => setRules({ ...rules, grace_period_minutes: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Break Duration (minutes)</label>
            <input
              type="number"
              value={rules.break_duration_minutes}
              onChange={(e) => setRules({ ...rules, break_duration_minutes: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg"
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-slate-700 pt-2">
          <input
            type="checkbox"
            checked={rules.allow_good_morning_checkin}
            onChange={(e) => setRules({ ...rules, allow_good_morning_checkin: e.target.checked })}
          />
          Allow "Good Morning" WhatsApp messages to auto-mark check-in
        </label>
      </div>
    </form>
  );
};
