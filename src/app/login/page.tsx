'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Lock, Shield, ShieldAlert } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import type { UserProfile } from '@/types/threat';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const fillDemoCredentials = () => {
    setError(null);
    setValue('email', 'demo@cybershield.ai', { shouldValidate: true });
    setValue('password', 'Demo@12345', { shouldValidate: true });
  };

  const onSubmit = async (values: LoginValues) => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error || 'Invalid credentials.');
        return;
      }
      setUser(data.user);
      router.push('/dashboard');
    } catch {
      setError('Unable to sign in right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="glass-panel w-full rounded-3xl p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/40 bg-cyan-500/15">
            <Shield className="h-6 w-6 text-cyan-300" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-white">Sign in to CyberShield AI</h1>
          <p className="mt-1 text-xs text-slate-400">
            Access your saved analysis history and security preferences.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Email</label>
            <input
              type="email"
              {...register('email')}
              placeholder="analyst@company.com"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Password</label>
            <input
              type="password"
              {...register('password')}
              placeholder="••••••••"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              <ShieldAlert className="h-4 w-4 text-red-400" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Sign In
          </button>
        </form>

        <div className="mt-5 rounded-2xl border border-cyan-400/20 bg-slate-950/60 p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-semibold text-cyan-200">Demo Analyst Account</p>
              <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                demo@cybershield.ai / Demo@12345
              </p>
            </div>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="shrink-0 rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-2.5 py-1.5 font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              Fill Demo
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Need an account?{' '}
          <Link href="/register" className="font-semibold text-cyan-300 hover:underline">
            Create one free
          </Link>
        </p>
      </div>
    </div>
  );
}

