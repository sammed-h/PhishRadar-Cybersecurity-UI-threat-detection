import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About CyberShield AI',
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="glass-panel rounded-3xl p-8">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-7 w-7 text-cyan-400" />
          <h1 className="text-3xl font-bold text-white">About CyberShield AI</h1>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          CyberShield AI is an AI-assisted cybersecurity threat intelligence workspace designed to
          help individuals and security teams inspect suspicious URLs, emails, SMS messages, and
          social engineering lures safely.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          Our zero-execution inspection pipeline parses domain structures, detects punycode/IDN
          homographs and brand lookalikes, highlights high-risk keywords, checks DNS records where
          available, and optionally integrates server-side AI and threat intelligence feeds only
          with explicit user consent.
        </p>
        <div className="mt-6">
          <Link
            href="/analyzer"
            className="inline-flex rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-xs font-bold text-slate-950"
          >
            Launch Threat Analyzer
          </Link>
        </div>
      </div>
    </div>
  );
}

