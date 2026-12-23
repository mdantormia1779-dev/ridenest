'use client';

import React, { useState } from 'react';

const NewsletterForm = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setStatus('error');
      return;
    }
    setStatus('subscribed');
    setEmail('');
  };

  return (
    <div className="col-span-2 sm:col-span-3 lg:col-span-2 min-w-0">
      <h3 className="text-xs sm:text-sm font-semibold text-white tracking-wide mb-2">
        Subscribe to RideNest
      </h3>
      <p className="text-xs text-slate-400 leading-relaxed mb-3.5">
        Sign up for curated vehicle picks, seasonal offers, and updates.
      </p>

      <form onSubmit={handleSubmit} noValidate className="flex items-center gap-2">
        <label htmlFor="footer-email" className="sr-only">
          Email address
        </label>
        <input
          id="footer-email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== 'idle') setStatus('idle');
          }}
          placeholder="Enter your email"
          className="min-w-0 flex-1 rounded-md bg-[#162238] border border-white/10 px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <button
          type="submit"
          className="shrink-0 rounded-md bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
        >
          Submit
        </button>
      </form>

      {status === 'error' && (
        <p className="mt-2 text-[11px] text-rose-400">
          Please enter a valid email address.
        </p>
      )}
      {status === 'subscribed' && (
        <p className="mt-2 text-[11px] text-emerald-400">
          Subscribed! Check your inbox for updates.
        </p>
      )}
      {status === 'idle' && (
        <p className="mt-2 text-[11px] text-slate-500 leading-snug">
          We respect your privacy. Unsubscribe anytime.
        </p>
      )}
    </div>
  );
};

export default NewsletterForm;