import React, { useState } from 'react';
import { ShieldCheck, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const LoginPage: React.FC = () => {
  const { signIn, isDemoMode } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetDob, setResetDob] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await signIn(email, password);
    if (res.error) setError(res.error);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-bold text-lg">
            W
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">WorkforceHub</h1>
            <p className="text-xs text-slate-500">Employee Management & Attendance SaaS</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              10-Digit Mobile Number or Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="7827470343 or admin@company.com"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              4-Digit Passcode or Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => {
                setShowForgot(!showForgot);
                setResetSent(false);
              }}
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Forgot Password? Request Admin Reset
            </button>
          </div>
        </form>

        {showForgot && (
          <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-3">
            {resetSent ? (
              <p className="text-emerald-700 font-medium">
                Reset request submitted for <strong>{resetEmail}</strong>. Admin/HR will update your
                password shortly.
              </p>
            ) : (
              <>
                <p className="font-semibold text-slate-800">Request Password Reset from Admin</p>
                <input
                  type="email"
                  placeholder="Your registered email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                />
                <input
                  type="date"
                  value={resetDob}
                  onChange={(e) => setResetDob(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                />
                <button
                  type="button"
                  onClick={() => resetEmail && setResetSent(true)}
                  className="w-full py-2 bg-slate-900 text-white rounded-lg font-medium"
                >
                  Send Reset Request to Admin
                </button>
              </>
            )}
          </div>
        )}

        {isDemoMode && (
          <div className="mt-6 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Demo Login Credentials:</p>
              <p>
                <strong>Admin:</strong> <code>admin@workforcehub.in</code> / <code>Admin@123</code>
              </p>
              <p>
                <strong>Employee:</strong> <code>rohan.verma@workforcehub.in</code> /{' '}
                <code>Emp@123</code>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
