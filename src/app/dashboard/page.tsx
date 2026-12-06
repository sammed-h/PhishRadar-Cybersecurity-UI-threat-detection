'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Download,
  LayoutDashboard,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '@/hooks/useAuth';
import { DEMO_DASHBOARD_METRICS, DEMO_SAMPLE_RECORDS } from '@/lib/demo-data';
import { exportReportToPdf } from '@/lib/export/pdf-report';
import { formatRelativeDate, getRiskStyles } from '@/lib/utils';
import type { SavedAnalysisRecord } from '@/types/threat';

export default function DashboardPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<SavedAnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadHistory = async () => {
      try {
        const res = await fetch('/api/history', { cache: 'no-store' });
        if (res.ok && active) {
          const data = (await res.json()) as {
            authenticated: boolean;
            records: SavedAnalysisRecord[];
          };
          setRecords(data.records ?? []);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadHistory();
    return () => {
      active = false;
    };
  }, [user]);

  const usingSampleData = records.length === 0;

  const stats = useMemo(() => {
    if (usingSampleData) {
      return DEMO_DASHBOARD_METRICS;
    }

    const high = records.filter((r) => r.riskLevel === 'HIGH' || r.riskLevel === 'CRITICAL').length;
    const medium = records.filter((r) => r.riskLevel === 'MEDIUM').length;
    const low = records.filter((r) => r.riskLevel === 'LOW').length;
    const critical = records.filter((r) => r.riskLevel === 'CRITICAL').length;
    const highOnly = records.filter((r) => r.riskLevel === 'HIGH').length;

    const kwCounts = new Map<string, number>();
    for (const r of records) {
      for (const kw of r.report.detectedKeywords) {
        kwCounts.set(kw.keyword, (kwCounts.get(kw.keyword) ?? 0) + kw.count);
      }
    }
    const topKeywords = Array.from(kwCounts.entries())
      .map(([keyword, count]) => ({ keyword, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const dayBuckets = new Map<string, { day: string; total: number; highRisk: number }>();
    for (const r of records) {
      const dayLabel = new Date(r.createdAt).toLocaleDateString(undefined, { weekday: 'short' });
      const prev = dayBuckets.get(dayLabel) ?? { day: dayLabel, total: 0, highRisk: 0 };
      prev.total += 1;
      if (r.riskLevel === 'HIGH' || r.riskLevel === 'CRITICAL') prev.highRisk += 1;
      dayBuckets.set(dayLabel, prev);
    }

    return {
      isSampleData: false,
      totalAnalyses: records.length,
      highRiskDetections: high,
      mediumRiskDetections: medium,
      lowRiskDetections: low,
      threatDistribution: [
        { name: 'Low Risk', value: low, color: '#10B981' },
        { name: 'Medium Risk', value: medium, color: '#F59E0B' },
        { name: 'High Risk', value: highOnly, color: '#F97316' },
        { name: 'Critical', value: critical, color: '#EF4444' },
      ],
      weeklyTrend: Array.from(dayBuckets.values()),
      topKeywords,
      recentAlerts: records
        .filter((r) => r.riskLevel === 'HIGH' || r.riskLevel === 'CRITICAL' || r.riskLevel === 'MEDIUM')
        .slice(0, 4)
        .map((r) => ({
          id: r.id,
          title: r.classification,
          preview: r.redactedPreview,
          riskScore: r.riskScore,
          riskLevel: r.riskLevel,
          time: formatRelativeDate(r.createdAt),
        })),
    };
  }, [records, usingSampleData]);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/history?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setRecords((prev) => prev.filter((r) => r.id !== id));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
            <LayoutDashboard className="h-3.5 w-3.5" />
            SECURITY OPERATIONS OVERVIEW
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Threat Analytics Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            {usingSampleData
              ? 'Displaying clearly labeled sample telemetry until you save real scans.'
              : `Live telemetry computed from ${records.length} saved scan record(s) for ${user?.email}.`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {usingSampleData && (
            <span className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200">
              Sample Demo Data Active
            </span>
          )}
          <Link
            href="/analyzer"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110"
          >
            <ScanSearch className="h-4 w-4" />
            New Threat Scan
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Analyses</span>
            <Activity className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-white">{stats.totalAnalyses}</div>
          <div className="mt-1 text-[11px] text-slate-400">
            {usingSampleData ? 'Sample dataset' : 'Saved account scans'}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>High / Critical Risk</span>
            <ShieldAlert className="h-4 w-4 text-red-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-red-400">
            {stats.highRiskDetections}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">Flagged for immediate caution</div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Medium Risk</span>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-amber-400">
            {stats.mediumRiskDetections}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">Requires independent verification</div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Low Risk</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-emerald-400">
            {stats.lowRiskDetections}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">Minimal heuristic triggers</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-2xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">
              Weekly Analysis Trend {usingSampleData ? '(Sample Data)' : ''}
            </h2>
            <span className="text-xs text-slate-400">Total vs High-Risk Scans</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.weeklyTrend}>
                <defs>
                  <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#00E5FF" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="highGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A1124',
                    borderColor: 'rgba(0,229,255,0.3)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total Scans"
                  stroke="#00E5FF"
                  fill="url(#totalGrad)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="highRisk"
                  name="High/Critical"
                  stroke="#EF4444"
                  fill="url(#highGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">
              Threat Distribution {usingSampleData ? '(Sample Data)' : ''}
            </h2>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.threatDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {stats.threatDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A1124',
                    borderColor: 'rgba(0,229,255,0.3)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            {stats.threatDistribution.map((item) => (
              <div key={item.name} className="flex items-center justify-between rounded-lg bg-slate-950/60 px-3 py-1.5">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="font-mono font-semibold text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Keywords & Alerts Row */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-2xl p-6 lg:col-span-5">
          <h2 className="text-sm font-bold text-white">
            Most Detected Suspicious Keywords {usingSampleData ? '(Sample)' : ''}
          </h2>
          <div className="mt-4 space-y-2.5">
            {stats.topKeywords.length === 0 ? (
              <p className="text-xs text-slate-400">No high-risk keywords detected in saved scans.</p>
            ) : (
              stats.topKeywords.map((kw) => (
                <div
                  key={kw.keyword}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5 text-xs"
                >
                  <span className="font-medium text-amber-200">{kw.keyword}</span>
                  <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-amber-300">
                    {kw.count} hits
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 lg:col-span-7">
          <h2 className="text-sm font-bold text-white">
            Recent Security Alerts {usingSampleData ? '(Sample Data)' : ''}
          </h2>
          <div className="mt-4 space-y-3">
            {stats.recentAlerts.length === 0 ? (
              <div className="flex items-center gap-2 text-xs text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                No elevated risk alerts in your saved scans yet.
              </div>
            ) : (
              stats.recentAlerts.map((alert) => {
                const st = getRiskStyles(alert.riskLevel);
                return (
                  <div
                    key={alert.id}
                    className="rounded-xl border border-white/10 bg-slate-950/60 p-4 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-white">{alert.title}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${st.badge}`}>
                        {alert.riskScore}/100 • {alert.riskLevel}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate font-mono text-[11px] text-slate-400">
                      {alert.preview}
                    </p>
                    <div className="mt-1 text-[10px] text-slate-500">{alert.time}</div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Recent Analysis Activity Table */}
      <div className="glass-panel mt-8 overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
          <div>
            <h2 className="text-sm font-bold text-white">
              Recent Analysis Activity {usingSampleData ? '(Sample Preview)' : ''}
            </h2>
            <p className="text-xs text-slate-400">
              {user
                ? 'Your saved threat reports are listed here with PDF export.'
                : 'Sign in or create an account to save and manage your personal scan history.'}
            </p>
          </div>
          {!user && (
            <Link
              href="/login"
              className="rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              Sign in to Save History
            </Link>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Preview (Redacted)</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Classification</th>
                {!usingSampleData && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                    Loading activity…
                  </td>
                </tr>
              ) : (
                (usingSampleData ? DEMO_SAMPLE_RECORDS : records).map((rec) => {
                  const st = getRiskStyles(rec.riskLevel);
                  return (
                    <tr key={rec.id} className="hover:bg-white/[0.03]">
                      <td className="whitespace-nowrap px-4 py-3 text-slate-400">
                        {formatRelativeDate(rec.createdAt)}
                      </td>
                      <td className="px-4 py-3 font-mono uppercase text-cyan-300">
                        {rec.inputType}
                      </td>
                      <td className="max-w-[280px] truncate px-4 py-3 font-mono text-slate-200">
                        {rec.redactedPreview}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${st.badge}`}>
                          {rec.riskScore}/100 ({rec.riskLevel})
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-300">{rec.classification}</td>
                      {!usingSampleData && 'report' in rec && (
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => exportReportToPdf((rec as SavedAnalysisRecord).report)}
                              title="Download PDF Report"
                              className="rounded-lg border border-white/15 p-1.5 text-cyan-300 hover:bg-cyan-500/15"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDelete(rec.id)}
                              title="Delete Record"
                              className="rounded-lg border border-white/15 p-1.5 text-red-300 hover:bg-red-500/15"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

