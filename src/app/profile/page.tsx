'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Download, History, Loader2, Save, Trash2, User } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { exportReportToPdf } from '@/lib/export/pdf-report';
import { formatRelativeDate, getRiskStyles } from '@/lib/utils';
import type { SavedAnalysisRecord, UserProfile } from '@/types/threat';

function ProfilePreferencesForm({
  user,
  onUpdated,
}: {
  user: UserProfile;
  onUpdated: (user: UserProfile) => void;
}) {
  const [name, setName] = useState(user.name);
  const [extConsent, setExtConsent] = useState(user.preferences.defaultExternalIntelConsent);
  const [aiConsent, setAiConsent] = useState(user.preferences.defaultAiAnalysisConsent);
  const [redactExports, setRedactExports] = useState(user.preferences.redactSensitiveInExports);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          preferences: {
            defaultExternalIntelConsent: extConsent,
            defaultAiAnalysisConsent: aiConsent,
            redactSensitiveInExports: redactExports,
          },
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { user: UserProfile };
        onUpdated(data.user);
        setSavedNotice(true);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="glass-panel space-y-4 rounded-2xl p-6 lg:col-span-5">
      <h2 className="flex items-center gap-2 text-base font-bold text-white">
        <User className="h-4 w-4 text-cyan-400" />
        Account Preferences
      </h2>

      <div>
        <label className="mb-1 block text-xs text-slate-300">Display Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs text-slate-300">Email</label>
        <input
          disabled
          value={user.email}
          className="w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-slate-400"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-slate-300">
        <input
          type="checkbox"
          checked={extConsent}
          onChange={(e) => setExtConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-400"
        />
        Default enable external threat-intel lookup consent
      </label>

      <label className="flex items-start gap-2.5 text-xs text-slate-300">
        <input
          type="checkbox"
          checked={aiConsent}
          onChange={(e) => setAiConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 text-violet-400"
        />
        Default enable server-side AI contextual analysis
      </label>

      <label className="flex items-start gap-2.5 text-xs text-slate-300">
        <input
          type="checkbox"
          checked={redactExports}
          onChange={(e) => setRedactExports(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 text-emerald-400"
        />
        Redact sensitive tokens & emails in exported PDF reports
      </label>

      {savedNotice && (
        <div className="flex items-center gap-1.5 text-xs text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          Preferences updated.
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 py-2.5 text-xs font-bold text-slate-950"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save Settings
      </button>
    </form>
  );
}

export default function ProfilePage() {
  const { user, loading, setUser } = useAuth();
  const [records, setRecords] = useState<SavedAnalysisRecord[]>([]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch('/api/history', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { records?: SavedAnalysisRecord[] }) => {
        if (active) setRecords(d.records ?? []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const handleDeleteRecord = async (id: string) => {
    const res = await fetch(`/api/history?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setRecords((prev) => prev.filter((r) => r.id !== id));
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-slate-400">
        Loading profile…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="glass-panel rounded-3xl p-8">
          <User className="mx-auto h-10 w-10 text-cyan-400" />
          <h1 className="mt-4 text-2xl font-bold text-white">Sign In Required</h1>
          <p className="mt-2 text-sm text-slate-300">
            Basic threat scans do not require an account, while Profile Settings and Analysis History
            require signing in.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/login"
              className="rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-bold text-slate-950"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-white">Profile & Analysis History</h1>
      <p className="mt-1 text-sm text-slate-400">
        Manage default analyzer consent settings and review your saved threat scans.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <ProfilePreferencesForm key={user.id} user={user} onUpdated={setUser} />

        <div className="glass-panel rounded-2xl p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <History className="h-4 w-4 text-cyan-400" />
            Saved Analysis History ({records.length})
          </h2>

          <div className="mt-4 space-y-3">
            {records.length === 0 ? (
              <p className="text-xs text-slate-400">
                No saved scans yet. Run a scan in the{' '}
                <Link href="/analyzer" className="text-cyan-300 hover:underline">
                  Threat Analyzer
                </Link>{' '}
                to automatically save it here.
              </p>
            ) : (
              records.map((rec) => {
                const st = getRiskStyles(rec.riskLevel);
                return (
                  <div
                    key={rec.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/70 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${st.badge}`}>
                          {rec.riskScore}/100 ({rec.riskLevel})
                        </span>
                        <span className="font-mono text-[10px] uppercase text-cyan-300">
                          {rec.inputType}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {formatRelativeDate(rec.createdAt)}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-semibold text-white">
                        {rec.classification}
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                        {rec.redactedPreview}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => exportReportToPdf(rec.report)}
                        className="rounded-lg border border-white/15 p-2 text-cyan-300 hover:bg-cyan-500/15"
                        title="Export PDF"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteRecord(rec.id)}
                        className="rounded-lg border border-white/15 p-2 text-red-300 hover:bg-red-500/15"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
