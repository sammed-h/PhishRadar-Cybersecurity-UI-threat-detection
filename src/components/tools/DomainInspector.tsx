'use client';

import { useState } from 'react';
import { Globe, Loader2, Search, ShieldAlert } from 'lucide-react';
import type { DomainAnalysisResult, FindingItem } from '@/types/threat';

export function DomainInspector() {
  const [target, setTarget] = useState('');
  const [externalConsent, setExternalConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    domain: DomainAnalysisResult;
    findings: FindingItem[];
    heuristicScore: number;
  } | null>(null);

  const handleInspect = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (target.trim().length < 3) {
      setError('Enter a domain name or URL to inspect.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/domain-inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target, externalIntelConsent: externalConsent }),
      });
      const data = (await res.json()) as {
        domain?: DomainAnalysisResult;
        findings?: FindingItem[];
        heuristicScore?: number;
        error?: string;
      };
      if (!res.ok || !data.domain) {
        setError(data.error || 'Domain inspection failed.');
        return;
      }
      setResult({
        domain: data.domain,
        findings: data.findings ?? [],
        heuristicScore: data.heuristicScore ?? 0,
      });
    } catch {
      setError('Network error while inspecting domain.');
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
              <Globe className="h-5 w-5 text-cyan-400" />
              Domain Inspector
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Inspect hostname syntax, punycode/IDN homographs, lookalike brand similarity, query
              parameters, and DNS records safely.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTarget('https://paypa1-security-check.xyz/login?redirect=https://evil.top')}
              className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-cyan-300 hover:border-cyan-400/40"
            >
              Sample Lookalike
            </button>
            <button
              type="button"
              onClick={() => setTarget('https://www.cloudflare.com')}
              className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-emerald-300 hover:border-emerald-400/40"
            >
              Sample Clean Domain
            </button>
          </div>
        </div>

        <form onSubmit={handleInspect} className="mt-4 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="Enter domain or URL (e.g. https://xn--pple-43d.com/login)"
              className="flex-1 rounded-xl border border-cyan-500/20 bg-slate-950/85 px-4 py-2.5 font-mono text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              Inspect Domain
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={externalConsent}
              onChange={(e) => setExternalConsent(e.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-400"
            />
            Allow external reputation check (Google Safe Browsing / VirusTotal / URLhaus if server
            keys are configured)
          </label>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              <ShieldAlert className="h-4 w-4 text-red-400" />
              {error}
            </div>
          )}
        </form>
      </div>

      {result && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-panel rounded-2xl p-6 text-xs">
            <h3 className="text-sm font-bold text-cyan-300">Syntax & Host Normalization</h3>
            <dl className="mt-4 space-y-2.5">
              <div className="flex justify-between gap-2 border-b border-white/10 pb-2">
                <dt className="text-slate-400">Extracted Domain (ASCII)</dt>
                <dd className="font-mono text-white">{result.domain.normalizedAscii}</dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-white/10 pb-2">
                <dt className="text-slate-400">Unicode Display</dt>
                <dd className="font-mono text-slate-200">{result.domain.unicodeDisplay}</dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-white/10 pb-2">
                <dt className="text-slate-400">Protocol / Path</dt>
                <dd className="font-mono text-slate-200">
                  {result.domain.protocol}://{result.domain.pathname}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-white/10 pb-2">
                <dt className="text-slate-400">Punycode / Homoglyphs</dt>
                <dd className="font-mono text-slate-200">
                  {result.domain.hasHomoglyphs ? 'Detected' : 'None'}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-white/10 pb-2">
                <dt className="text-slate-400">Subdomain Depth</dt>
                <dd className="font-mono text-slate-200">{result.domain.subdomainDepth}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-400">Heuristic Domain Risk</dt>
                <dd className="font-mono font-bold text-cyan-300">
                  {result.heuristicScore} / 60 pts
                </dd>
              </div>
            </dl>
          </div>

          <div className="glass-panel rounded-2xl p-6 text-xs">
            <h3 className="text-sm font-bold text-emerald-300">DNS & Reputation Details</h3>
            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3">
                <div className="font-semibold text-white">
                  DNS Status: <span className="font-mono text-cyan-300">{result.domain.dns.status}</span>
                </div>
                <p className="mt-1 text-slate-400">{result.domain.dns.note}</p>
                {result.domain.dns.aRecords.length > 0 && (
                  <div className="mt-1.5 font-mono text-[11px] text-slate-300">
                    A: {result.domain.dns.aRecords.join(', ')}
                  </div>
                )}
                {result.domain.dns.mxRecords.length > 0 && (
                  <div className="mt-1 font-mono text-[11px] text-slate-300">
                    MX: {result.domain.dns.mxRecords.join(', ')}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3">
                <div className="font-semibold text-white">External Threat Intelligence</div>
                <ul className="mt-1.5 space-y-1 text-slate-300">
                  {result.domain.externalIntel.results.map((r) => (
                    <li key={r.provider}>
                      <span className="font-semibold">{r.provider}:</span> {r.summary}
                    </li>
                  ))}
                </ul>
              </div>

              {result.findings.length > 0 && (
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
                  <div className="font-semibold text-amber-200">
                    Detected Pattern Warnings ({result.findings.length})
                  </div>
                  <ul className="mt-1.5 space-y-1 text-amber-100/90">
                    {result.findings.map((f) => (
                      <li key={f.id}>• {f.title}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

