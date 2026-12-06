'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Globe,
  Info,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RiskMeter } from '@/components/cyber/RiskMeter';
import { exportReportToPdf } from '@/lib/export/pdf-report';
import { cn, getRiskStyles } from '@/lib/utils';
import type { AnalysisReport, FindingItem, VerificationStatus } from '@/types/threat';
import { HighlightedContent } from './HighlightedContent';

interface AnalysisReportViewProps {
  report: AnalysisReport;
  rawTextForHighlight?: string;
  savedToHistory?: boolean;
}

function StatusPill({ status }: { status: VerificationStatus }) {
  if (status === 'verified_threat_intel') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-red-400/40 bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red-300">
        <ShieldAlert className="h-3 w-3" />
        Verified Threat Intel
      </span>
    );
  }
  if (status === 'inconclusive') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-slate-500/40 bg-slate-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
        <Info className="h-3 w-3" />
        Inconclusive
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-cyan-300">
      Heuristic Indicator
    </span>
  );
}

function FindingRow({ finding }: { finding: FindingItem }) {
  const [expanded, setExpanded] = useState(false);

  const severityColor =
    finding.severity === 'critical'
      ? 'text-red-400 border-red-500/30 bg-red-500/10'
      : finding.severity === 'high'
        ? 'text-orange-400 border-orange-500/30 bg-orange-500/10'
        : finding.severity === 'medium'
          ? 'text-amber-400 border-amber-500/30 bg-amber-500/10'
          : 'text-slate-300 border-slate-500/30 bg-slate-500/10';

  return (
    <div className="rounded-xl border border-white/10 bg-slate-950/60 transition hover:border-cyan-400/30">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              'rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase',
              severityColor
            )}
          >
            {finding.severity}
          </span>
          <span className="text-sm font-semibold text-white">{finding.title}</span>
          <StatusPill status={finding.status} />
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          {finding.points > 0 && (
            <span className="font-mono text-xs text-cyan-300">+{finding.points} pts</span>
          )}
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-white/10 px-4 py-3 text-xs leading-relaxed text-slate-300">
          <p>{finding.description}</p>
          {finding.evidence && (
            <div className="mt-2 rounded-lg bg-slate-900/90 px-3 py-2 font-mono text-[11px] text-cyan-200">
              Evidence: {finding.evidence}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function AnalysisReportView({
  report,
  rawTextForHighlight,
  savedToHistory,
}: AnalysisReportViewProps) {
  const [copied, setCopied] = useState(false);
  const riskStyles = getRiskStyles(report.riskLevel);

  const handleCopySummary = async () => {
    const summaryText = [
      `CyberShield AI Security Report (${report.id})`,
      `Risk Score: ${report.riskScore}/100 (${report.riskLevel}) [Heuristic Estimate]`,
      `Classification: ${report.classification}`,
      `Phishing Probability Estimate: ${report.phishingProbabilityEstimate}%`,
      `Summary: ${report.explanation}`,
      '',
      'Detected Indicators:',
      ...(report.findings.length > 0
        ? report.findings.map((f) => `- [${f.severity.toUpperCase()} | ${f.status}] ${f.title}`)
        : ['- No strong heuristic indicators detected.']),
      '',
      'Recommended Actions:',
      ...report.recommendations.map((r) => `- ${r}`),
    ].join('\n');

    await navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/20 bg-slate-900/70 px-5 py-3.5 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
          <span className="font-mono text-cyan-300">ID: {report.id.slice(0, 8)}</span>
          <span className="text-slate-600">•</span>
          <span>Mode: {report.inputType.toUpperCase()}</span>
          {savedToHistory && (
            <>
              <span className="text-slate-600">•</span>
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Saved to History
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopySummary()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/40 hover:text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy Report'}
          </button>
          <button
            type="button"
            onClick={() => exportReportToPdf(report)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:brightness-110"
          >
            <Download className="h-3.5 w-3.5" />
            Export PDF Report
          </button>
        </div>
      </div>

      {/* Risk Overview & Breakdown Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel flex flex-col items-center justify-center rounded-2xl p-6 lg:col-span-4">
          <RiskMeter score={report.riskScore} riskLevel={report.riskLevel} />
          <div className="mt-4 w-full rounded-xl border border-white/10 bg-slate-950/70 p-3 text-center">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Phishing Probability Estimate
            </div>
            <div className={`mt-0.5 font-mono text-xl font-bold ${riskStyles.text}`}>
              {report.phishingProbabilityEstimate}%
            </div>
            <p className="mt-1 text-[10px] text-slate-500">
              Heuristic pattern estimate — not a calibrated AI probability or confirmed verdict.
            </p>
          </div>
        </div>

        <div className="glass-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-cyan-500/15 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                Threat Classification
              </span>
              {report.isHeuristicOnly && (
                <span className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] text-slate-300">
                  Local Heuristic Assessment
                </span>
              )}
            </div>
            <h3 className="mt-2.5 text-xl font-bold text-white">{report.classification}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{report.explanation}</p>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Risk Factor Breakdown (Heuristic Points)</span>
              <span>Max Category Contribution</span>
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={report.riskBreakdown}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                >
                  <CartesianGrid stroke="rgba(148,163,184,0.1)" horizontal={false} />
                  <XAxis type="number" domain={[0, 40]} stroke="#64748b" fontSize={11} />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={150}
                    stroke="#94a3b8"
                    fontSize={11}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A1124',
                      borderColor: 'rgba(0,229,255,0.3)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                    {report.riskBreakdown.map((entry, idx) => (
                      <Cell
                        key={entry.category}
                        fill={
                          idx === 3
                            ? '#EF4444'
                            : entry.score >= 20
                              ? '#F97316'
                              : entry.score >= 10
                                ? '#00E5FF'
                                : '#10B981'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Optional AI Context Box */}
      {report.aiAnalysis && (
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-violet-300">
            <Sparkles className="h-4 w-4" />
            Contextual AI Assessment
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            {report.aiAnalysis.summary || report.aiAnalysis.note}
          </p>
          {report.aiAnalysis.tactics && report.aiAnalysis.tactics.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {report.aiAnalysis.tactics.map((tactic) => (
                <span
                  key={tactic}
                  className="rounded-full border border-violet-400/30 bg-violet-500/10 px-2.5 py-0.5 text-[11px] text-violet-200"
                >
                  {tactic}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Highlighted Suspicious Keywords & Content */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
            Highlighted Content & Detected Keywords ({report.detectedKeywords.length})
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {report.detectedKeywords.map((kw) => (
              <span
                key={kw.keyword}
                className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-200"
              >
                {kw.keyword} ×{kw.count}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-3 max-h-56 overflow-y-auto rounded-xl border border-white/10 bg-slate-950/80 p-4">
          <HighlightedContent
            text={rawTextForHighlight || report.redactedPreview}
            keywords={report.detectedKeywords}
          />
        </div>
      </div>

      {/* Expandable Findings */}
      <div className="glass-panel rounded-2xl p-6">
        <h4 className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
          Detailed Indicators & Findings ({report.findings.length})
        </h4>
        <div className="mt-4 space-y-2.5">
          {report.findings.length === 0 ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-200">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              No suspicious URL patterns, high-risk keywords, or phishing indicators were triggered.
            </div>
          ) : (
            report.findings.map((finding) => <FindingRow key={finding.id} finding={finding} />)
          )}
        </div>
      </div>

      {/* Domain Intelligence */}
      {report.domainAnalyses.length > 0 && (
        <div className="glass-panel rounded-2xl p-6">
          <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-cyan-300">
            <Globe className="h-4 w-4" />
            Domain & URL Intelligence ({report.domainAnalyses.length})
          </h4>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {report.domainAnalyses.map((dom, idx) => (
              <div
                key={`${dom.extractedDomain}-${idx}`}
                className="rounded-xl border border-white/10 bg-slate-950/75 p-4 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-sm font-semibold text-white">
                      {dom.extractedDomain}
                    </div>
                    {dom.isPunycode && (
                      <div className="mt-0.5 text-amber-300">
                        Unicode display: {dom.unicodeDisplay}
                      </div>
                    )}
                  </div>
                  <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] uppercase text-cyan-300">
                    {dom.protocol}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                  <div>Subdomain depth: {dom.subdomainDepth}</div>
                  <div>Shortener: {dom.isUrlShortener ? 'Yes' : 'No'}</div>
                  <div>IP literal: {dom.isIPAddress ? 'Yes' : 'No'}</div>
                  <div>Punycode/IDN: {dom.hasHomoglyphs ? 'Yes' : 'No'}</div>
                </div>

                {dom.lookalikeTarget && (
                  <div className="mt-2.5 rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-[11px] text-red-200">
                    Lookalike Warning: {dom.lookalikeTarget.reason} ({dom.lookalikeTarget.similarity}% match)
                  </div>
                )}

                <div className="mt-3 border-t border-white/10 pt-2.5">
                  <div className="font-semibold text-slate-200">
                    DNS Status: <span className="font-mono text-cyan-300">{dom.dns.status}</span>
                  </div>
                  <p className="mt-0.5 text-slate-400">{dom.dns.note}</p>
                  {dom.dns.aRecords.length > 0 && (
                    <div className="mt-1 font-mono text-[10px] text-slate-300">
                      A: {dom.dns.aRecords.join(', ')}
                    </div>
                  )}
                </div>

                <div className="mt-3 border-t border-white/10 pt-2.5">
                  <div className="font-semibold text-slate-200">External Threat Intelligence</div>
                  <ul className="mt-1 space-y-1 text-[11px] text-slate-400">
                    {dom.externalIntel.results.map((ext) => (
                      <li key={ext.provider} className="flex items-start justify-between gap-2">
                        <span className="text-slate-300">{ext.provider}:</span>
                        <span className="text-right">{ext.summary}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Actions & Limitations */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass-panel rounded-2xl p-6">
          <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            Recommended Security Actions
          </h4>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-200">
            {report.recommendations.map((rec) => (
              <li key={rec} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-amber-300">
            <AlertTriangle className="h-4 w-4" />
            Analysis Scope & Limitations
          </h4>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
            {report.limitations.map((lim) => (
              <li key={lim} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                <span>{lim}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

