import React, { useState } from 'react';
import { MessageSquarePlus, Shield } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';

interface FeedbackItem {
  id: string;
  category: string;
  subject: string;
  message: string;
  is_anonymous: boolean;
  author_name: string;
  status: 'submitted' | 'under_review' | 'in_progress' | 'resolved';
  created_at: string;
}

const INITIAL_FEEDBACK: FeedbackItem[] = [
  {
    id: 'fb-1',
    category: 'Work Environment Feedback',
    subject: 'Meeting room AC maintenance',
    message: 'Conference room B AC needs servicing before summer.',
    is_anonymous: true,
    author_name: 'Anonymous',
    status: 'under_review',
    created_at: new Date().toISOString().split('T')[0],
  },
];

export const FeedbackPage: React.FC = () => {
  const { profile, role } = useAuth();
  const [items, setItems] = useState<FeedbackItem[]>(INITIAL_FEEDBACK);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    category: 'General Feedback',
    subject: '',
    message: '',
    is_anonymous: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const created: FeedbackItem = {
      id: `fb-${Date.now()}`,
      category: form.category,
      subject: form.subject,
      message: form.message,
      is_anonymous: form.is_anonymous,
      author_name: form.is_anonymous ? 'Anonymous' : profile?.full_name ?? 'Employee',
      status: 'submitted',
      created_at: new Date().toISOString().split('T')[0],
    };
    setItems([created, ...items]);
    setShowAdd(false);
    setForm({ category: 'General Feedback', subject: '', message: '', is_anonymous: false });
  };

  const updateStatus = (id: string, status: FeedbackItem['status']) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  const isAdmin = role === 'super_admin' || role === 'hr_manager';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Employee Feedback</h1>
          <p className="text-xs text-slate-500">
            Submit suggestions, workplace feedback, or issues (anonymous option supported)
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg"
        >
          <MessageSquarePlus className="w-4 h-4" /> Submit Feedback
        </button>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  {item.category}
                </span>
                <h3 className="text-sm font-semibold text-slate-900 mt-1.5">{item.subject}</h3>
              </div>
              <StatusBadge status={item.status} />
            </div>
            <p className="text-xs text-slate-600 mt-2">{item.message}</p>
            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                {item.is_anonymous && <Shield className="w-3.5 h-3.5 text-purple-600" />}
                Submitted by: <strong className="text-slate-600">{item.author_name}</strong> •{' '}
                {item.created_at}
              </span>
              {isAdmin && (
                <select
                  value={item.status}
                  onChange={(e) => updateStatus(item.id, e.target.value as FeedbackItem['status'])}
                  className="px-2 py-1 border border-slate-200 rounded bg-white text-slate-700 text-xs"
                >
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Submit Feedback">
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            >
              <option>General Feedback</option>
              <option>Work Environment Feedback</option>
              <option>Management Feedback</option>
              <option>Suggestions</option>
              <option>Complaints</option>
              <option>Technical Issues</option>
            </select>
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Subject *</label>
            <input
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Message *</label>
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg"
            />
          </div>
          <label className="flex items-center gap-2 text-slate-700">
            <input
              type="checkbox"
              checked={form.is_anonymous}
              onChange={(e) => setForm({ ...form, is_anonymous: e.target.checked })}
            />
            Submit anonymously (hide my name from HR/Admin)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
              Submit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
