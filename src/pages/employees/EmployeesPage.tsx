import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, UserCheck, UserX } from 'lucide-react';
import { dataService } from '../../services/dataService';
import { Department, Employee, Shift } from '../../types/database';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';

export const EmployeesPage: React.FC<{ openCreateModal?: boolean }> = ({
  openCreateModal = false,
}) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(openCreateModal);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    passcode: '',
    whatsapp_number: '',
    department_id: '',
    designation: '',
    default_shift_id: '',
    joining_date: new Date().toISOString().split('T')[0],
  });

  const load = async () => {
    const [emps, depts, shfs] = await Promise.all([
      dataService.getEmployees(),
      dataService.getDepartments(),
      dataService.getShifts(),
    ]);
    setEmployees(emps);
    setDepartments(depts);
    setShifts(shfs);
    if (depts[0] && !form.department_id) {
      setForm((f) => ({ ...f, department_id: depts[0].id, default_shift_id: shfs[0]?.id ?? '' }));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return employees.filter((e) => {
      const q = search.toLowerCase();
      const matchQ =
        !q ||
        e.full_name.toLowerCase().includes(q) ||
        e.employee_code.toLowerCase().includes(q) ||
        e.designation.toLowerCase().includes(q);
      const matchDept = deptFilter === 'all' || e.department_id === deptFilter;
      return matchQ && matchDept;
    });
  }, [employees, search, deptFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const nextNum = String(employees.length + 1).padStart(3, '0');
      const cleanPhone = form.phone.replace(/\D/g, '').slice(-10);
      const derivedEmail = form.email || `${cleanPhone}@workforcehub.local`;

      if (!dataService.isDemo()) {
        const { supabase } = await import('../../lib/supabase');
        const { data, error } = await supabase.functions.invoke('create-employee', {
          body: {
            employee_code: `EMP-${nextNum}`,
            full_name: form.full_name,
            email: derivedEmail,
            phone: cleanPhone,
            passcode: form.passcode || cleanPhone.slice(-4),
            department_id: form.department_id || null,
            designation: form.designation || 'Staff',
            joining_date: form.joining_date,
            default_shift_id: form.default_shift_id || null,
          },
        });
        if (error) throw new Error(error.message || 'Failed to create employee');
        if (data?.error) throw new Error(data.error);
      } else {
        await dataService.createEmployee({
          employee_code: `EMP-${nextNum}`,
          full_name: form.full_name,
          email: derivedEmail,
          phone: cleanPhone,
          whatsapp_number: cleanPhone,
          department_id: form.department_id || null,
          designation: form.designation || 'Staff',
          joining_date: form.joining_date,
          employment_status: 'active',
          default_shift_id: form.default_shift_id || null,
        });
      }
      setShowAdd(false);
      setForm({
        full_name: '',
        email: '',
        phone: '',
        passcode: '',
        whatsapp_number: '',
        department_id: departments[0]?.id ?? '',
        designation: '',
        default_shift_id: shifts[0]?.id ?? '',
        joining_date: new Date().toISOString().split('T')[0],
      });
      await load();
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const toggleStatus = async (emp: Employee) => {
    const next = emp.employment_status === 'active' ? 'inactive' : 'active';
    await dataService.updateEmployeeStatus(emp.id, next);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Employees</h1>
          <p className="text-xs text-slate-500">Manage employee directory, shifts, and WhatsApp numbers</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg self-start"
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, ID, or designation..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg"
            />
          </div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase">
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4">Shift</th>
                <th className="py-3 px-4">WhatsApp</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <Link
                      to={`/employees/${emp.id}`}
                      className="font-medium text-blue-600 hover:underline block"
                    >
                      {emp.full_name}
                    </Link>
                    <span className="text-[11px] text-slate-500">{emp.employee_code}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{emp.department?.name ?? '—'}</td>
                  <td className="py-3 px-4 text-slate-600">{emp.designation}</td>
                  <td className="py-3 px-4 text-slate-600">{emp.default_shift?.name ?? '—'}</td>
                  <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">
                    {emp.whatsapp_number ?? '—'}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={emp.employment_status} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => toggleStatus(emp)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 text-[11px]"
                    >
                      {emp.employment_status === 'active' ? (
                        <>
                          <UserX className="w-3.5 h-3.5 text-rose-500" /> Deactivate
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-3.5 h-3.5 text-emerald-500" /> Activate
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add New Employee">
        <form onSubmit={handleCreate} className="space-y-3 text-xs">
          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
              {errorMsg}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Full Name *</label>
              <input
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">10-Digit Mobile Number *</label>
              <input
                required
                placeholder="7827470343"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">4-Digit Passcode *</label>
              <input
                required
                maxLength={4}
                placeholder="0343"
                value={form.passcode}
                onChange={(e) => setForm({ ...form, passcode: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Department</label>
              <select
                value={form.department_id}
                onChange={(e) => setForm({ ...form, department_id: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Designation *</label>
              <input
                required
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Assigned Shift</label>
              <select
                value={form.default_shift_id}
                onChange={(e) => setForm({ ...form, default_shift_id: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
              >
                {shifts.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Joining Date</label>
              <input
                type="date"
                value={form.joining_date}
                onChange={(e) => setForm({ ...form, joining_date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
            >
              Save Employee
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
