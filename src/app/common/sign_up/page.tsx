'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Lock, Mail, User, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { signUpAction } from '@/actions/authentication';

export default function SignUpPage() {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    try {
      const res = await signUpAction(formData);
      if (res && !res.success && res.error) {
        setErrorMsg(res.error);
      }
    } catch {
      // Next.js redirect on success
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back Link */}
      <div>
        <Link
          href="/common/dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-dlsu-green font-medium transition group"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to repository</span>
        </Link>
      </div>

      {/* Main Form Card */}
      <div className="border border-slate-200 bg-white p-6 sm:p-8 rounded-none shadow-sm space-y-6">
        {/* Header Branding */}
        <div className="space-y-2 border-b border-slate-200 pb-5">
          <div className="flex items-center gap-2 text-dlsu-green mb-1">
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-dlsu-green fill-none stroke-current stroke-[2.5]"
              strokeLinecap="square"
            >
              <line x1="12" y1="2" x2="12" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
              <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
            </svg>
            <span className="font-bold text-xs uppercase tracking-wider text-slate-700">
              The Green Archives
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Create Account
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Register with your DLSU email to submit and access research.
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3 border border-red-200 bg-red-50 text-red-700 text-xs flex items-center gap-2 rounded-none">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="full_name"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
            >
              Full Name
            </label>
            <div className="flex h-10 items-stretch border border-slate-300 bg-white focus-within:border-slate-900 transition rounded-none">
              <div className="flex items-center pl-3 pr-2 text-slate-400">
                <User className="w-3.5 h-3.5" />
              </div>
              <input
                id="full_name"
                name="full_name"
                type="text"
                required
                placeholder="Firstname Lastname"
                className="flex-1 bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none px-2 rounded-none"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
            >
              DLSU Email
            </label>
            <div className="flex h-10 items-stretch border border-slate-300 bg-white focus-within:border-slate-900 transition rounded-none">
              <div className="flex items-center pl-3 pr-2 text-slate-400">
                <Mail className="w-3.5 h-3.5" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="name.surname@dlsu.edu.ph"
                className="flex-1 bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none px-2 rounded-none"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
            >
              Password
            </label>
            <div className="flex h-10 items-stretch border border-slate-300 bg-white focus-within:border-slate-900 transition rounded-none">
              <div className="flex items-center pl-3 pr-2 text-slate-400">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <input
                id="password"
                name="password"
                type="password"
                required
                placeholder="Create password"
                className="flex-1 bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none px-2 rounded-none"
              />
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-dlsu-green hover:bg-dlsu-dark text-white font-semibold text-xs py-2.5 rounded-none shadow-sm flex items-center justify-center gap-1.5 transition mt-3"
          >
            <span>{loading ? 'Creating...' : 'Create Account'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </form>

        {/* Footer Navigation */}
        <div className="pt-4 border-t border-slate-200 text-center text-xs text-slate-600">
          <span>Already have an account? </span>
          <Link
            href="/common/sign_in"
            className="text-dlsu-green font-semibold hover:underline hover:decoration-dlsu-green hover:underline-offset-4 transition ml-1"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
