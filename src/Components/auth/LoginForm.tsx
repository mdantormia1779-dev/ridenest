'use client';

import { DEMO_ACCOUNTS, DemoAccount } from '@/app/data/demoAccounts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

function persistDemoSession(account: DemoAccount) {
  if (typeof window === 'undefined') return;
  const loggedInAt = new Date().toISOString();
  window.localStorage.setItem(
    'ridenest_demo_session',
    JSON.stringify({
      role: account.role,
      email: account.email,
      loggedInAt,
    })
  );
}

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleRedirect, setRoleRedirect] = useState('/dashboard/customer');
  const [activeDemoRole, setActiveDemoRole] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const applyDemoAccount = (account: DemoAccount, autoNavigate = false) => {
    setError(null);
    setEmail(account.email);
    setPassword(account.password);
    setRoleRedirect(account.redirectTo);
    setActiveDemoRole(account.role);

    persistDemoSession(account);

    if (autoNavigate) {
      setLoading(true);
      router.push(account.redirectTo);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const matchedDemo = DEMO_ACCOUNTS.find(
        (acc) => acc.email.toLowerCase() === trimmedEmail.toLowerCase()
      );
      const targetRoute = matchedDemo ? matchedDemo.redirectTo : roleRedirect;

      if (typeof window !== 'undefined' && rememberMe) {
        window.localStorage.setItem('ridenest_last_email', trimmedEmail);
      }

      if (matchedDemo) {
        persistDemoSession(matchedDemo);
      }

      router.push(targetRoute);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Demo Role Quick Login */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Demo Role Login
          </p>
          <span className="text-[11px] text-slate-400">1-click access</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map((acc) => {
            const isSelected = activeDemoRole === acc.role;
            return (
              <button
                key={acc.role}
                type="button"
                disabled={loading}
                onClick={() => applyDemoAccount(acc, true)}
                className={`group text-left rounded-xl border p-2.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50/30'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-blue-600">
                    {acc.badge}
                  </span>
                  <span className="text-[10px] text-slate-400 group-hover:text-blue-600">
                    &rarr;
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-900 mt-0.5 leading-snug">
                  {acc.label.replace(' Dashboard', '')}
                </p>
              </button>
            );
          })}
        </div>

        {/* Fill-only chips (optional inspection) */}
        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] text-slate-500">
          <span>Fill only:</span>
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={`${acc.role}-fill`}
              type="button"
              onClick={() => applyDemoAccount(acc, false)}
              className="underline decoration-slate-300 hover:text-blue-600 cursor-pointer"
            >
              {acc.badge}
            </button>
          ))}
        </div>
      </div>

      {/* Standard Login Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Email address
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-slate-700"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Remember me
          </label>

          {activeDemoRole && (
            <span className="font-semibold text-blue-600 capitalize">
              Role: {activeDemoRole}
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#09111f] hover:bg-slate-800 disabled:opacity-60 py-3 text-sm font-semibold text-white shadow-sm transition-colors cursor-pointer"
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="text-center text-xs text-slate-500">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="font-semibold text-blue-600 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}