'use client';

import { useState } from 'react';
import { Layers, Loader2, Play, ShieldAlert } from 'lucide-react';
import { AnalysisReportView } from '@/components/analyzer/AnalysisReportView';
import { getRiskStyles } from '@/lib/utils';
import type { BulkUrlResultItem } from '@/types/threat';

const SAMPLE_BULK_URLS = [
  'https://www.cisa.gov/secure-our-world',
  'http://paypa1-security-verify.xyz/login?redirect=https://evil.top',
  'https://bit.ly/3xKycVerify',
  'http://198.51.100.42/auth/bank-update',
].join('\n');

export function BulkUrlScanner() {
  const [urlsText, setUrlsText] = useState('');
  const [externalConsent, setExternalConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<BulkUrlResultItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<BulkUrlResultItem | null>(null);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSelectedItem(null);
    if (urlsText.trim().length < 3) {
      setError('Paste at least one URL (one per line) to scan.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/bulk-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urlsText, externalIntelConsent: externalConsent }),
      });
      const data = (await res.json()) as {
        results?: BulkUrlResultItem[];
        error?: string;
      };
      if (!res.ok || !data.results) {
        setError(data.error || 'Bulk URL scan failed.');
        return;
      }
      setResults(data.results);
      if (data.results.length > 0) {
        setSelectedItem(data.results[0]);
      }
    } catch {
      setError('Network error during bulk URL scan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Layers className="h-5 w-5 text-cyan-400" />
              Bulk URL Scanner
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Paste up to 25 URLs (one per line or comma-separated) to inspect each URL
              individually without visiting them.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setUrlsText(SAMPLE_BULK_URLS)}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:border-cyan-400/40"
          >
            Load Sample Batch
          </button>
        </div>

        <form onSubmit={handleScan} className="mt-4 space-y-4">
          <textarea
            rows={5}
            value={urlsText}
            onChange={(e) => setUrlsText(e.target.value)}
            placeholder="https://example.com&#10;http://paypa1-verify.xyz/login&#10;https://bit.ly/example"
            className="w-full rounded-xl border border-cyan-500/20 bg-slate-950/85 p-3.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={externalConsent}
                onChange={(e) => setExternalConsent(e.target.checked)}
                className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-400"
              />
              Consent to external threat intel lookups (if configured on server)
            </label>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              {loading ? 'Scanning Batch…' : 'Scan All URLs'}
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              <ShieldAlert className="h-4 w-4 text-red-400" />
              {error}
            </div>
          )}
        </form>
      </div>

      {results.length > 0 && (
        <div className="glass-panel overflow-hidden rounded-2xl">
          <div className="border-b border-white/10 px-6 py-4">
            <h3 className="text-sm font-bold text-white">
              Batch Results ({results.length} URLs analyzed) — Click any row to inspect full report
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">URL</th>
                  <th className="px-4 py-3">Domain</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Risk</th>
                  <th className="px-4 py-3">Top Heuristic Finding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {results.map((item) => {
                  const st = getRiskStyles(item.riskLevel);
                  const active = selectedItem?.url === item.url;
                  return (
                    <tr
                      key={item.url}
                      onClick={() => setSelectedItem(item)}
                      className={`cursor-pointer transition ${
                        active ? 'bg-cyan-500/10' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <td className="max-w-[240px] truncate px-4 py-3 font-mono text-slate-200">
                        {item.url}
                      </td>
                      <td className="px-4 py-3 font-mono text-cyan-300">{item.domain}</td>
                      <td className={`px-4 py-3 font-mono font-bold ${st.text}`}>
                        {item.riskScore}/100
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${st.badge}`}>
                          {item.riskLevel}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-300">{item.topFinding}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedItem && (
        <div className="pt-2">
          <AnalysisReportView
            report={selectedItem.report}
            rawTextForHighlight={selectedItem.url}
          />
        </div>
      )}
    </div>
  );
}

