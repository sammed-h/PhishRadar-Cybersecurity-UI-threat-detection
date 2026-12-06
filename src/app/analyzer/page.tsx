import type { Metadata } from 'next';
import { ShieldCheck } from 'lucide-react';
import { ThreatAnalyzerWorkspace } from '@/components/analyzer/ThreatAnalyzerWorkspace';

export const metadata: Metadata = {
  title: 'Advanced Threat Analyzer',
  description:
    'Analyze suspicious URLs, emails, SMS alerts, and social messages with CyberShield AI zero-execution threat intelligence.',
};

export default function AnalyzerPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            ZERO-EXECUTION WORKSPACE
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Advanced Threat Analyzer
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Inspect URLs, phishing emails, SMS messages, social chats, or uploaded `.txt` files.
            CyberShield AI separates heuristic indicators from verified external intelligence.
          </p>
        </div>
      </div>

      <ThreatAnalyzerWorkspace />
    </div>
  );
}

