'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Globe, Link2, MailWarning, ShieldAlert, Tag } from 'lucide-react';
import { RiskMeter } from '@/components/cyber/RiskMeter';

const PREVIEW_SCENARIOS = [
  {
    id: 'url',
    label: 'Suspicious URL Detection',
    icon: Link2,
    sampleTitle: 'Lookalike Domain + Open Redirect (Demo Sample)',
    sampleInput: 'http://paypa1-security-verify.xyz/login?redirect=https://evil-portal.top/auth',
    score: 84,
    riskLevel: 'CRITICAL' as const,
    indicators: [
      'Lookalike character substitution ("paypa1" mimicking "paypal")',
      'Unencrypted HTTP protocol on a login path',
      'High-abuse .xyz TLD + suspicious redirect parameter',
    ],
  },
  {
    id: 'phishing',
    label: 'Phishing Message Detection',
    icon: MailWarning,
    sampleTitle: 'Urgent Account Suspension Lure (Demo Sample)',
    sampleInput:
      'Urgent action required: Your account is suspended due to unusual login detected. Enter your password and OTP verification code within 24 hours.',
    score: 81,
    riskLevel: 'CRITICAL' as const,
    indicators: [
      'Urgency & pressure tactic ("within 24 hours")',
      'Credential harvesting + unexpected OTP request',
      'Account suspension intimidation lure',
    ],
  },
  {
    id: 'keywords',
    label: 'High-Risk Keyword Identification',
    icon: Tag,
    sampleTitle: 'Financial KYC & Reward Lure (Demo Sample)',
    sampleInput:
      'Bank account blocked! KYC verification required immediately. Click immediately to claim your reward or update your payment details.',
    score: 76,
    riskLevel: 'CRITICAL' as const,
    indicators: [
      '4 matched high-risk phrases ("Bank account blocked", "KYC verification required", "Click immediately", "Update your payment details")',
      'Financial fraud pressure framing',
    ],
  },
  {
    id: 'domain',
    label: 'Domain & Risk Visualization',
    icon: Globe,
    sampleTitle: 'Shortener & Subdomain Obfuscation (Demo Sample)',
    sampleInput: 'https://secure.login.bank-support.xn--p1ai/verify?session=9821a',
    score: 68,
    riskLevel: 'HIGH' as const,
    indicators: [
      'IDN Punycode ("xn--") domain detected',
      'Multi-level deceptive subdomain structure',
      'Session token query parameter in untrusted link',
    ],
  },
];

export function ThreatDetectionPreview() {
  const [selectedId, setSelectedId] = useState(PREVIEW_SCENARIOS[0].id);
  const current =
    PREVIEW_SCENARIOS.find((item) => item.id === selectedId) ?? PREVIEW_SCENARIOS[0];

  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
            INTERACTIVE DEMO PREVIEW
          </span>
          <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
            See How CyberShield AI Breaks Down Threats
          </h3>
        </div>
        <Link
          href="/analyzer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
        >
          Test Your Own Input
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Scenario Switcher */}
      <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {PREVIEW_SCENARIOS.map((scenario) => {
          const Icon = scenario.icon;
          const active = scenario.id === current.id;
          return (
            <button
              key={scenario.id}
              type="button"
              onClick={() => setSelectedId(scenario.id)}
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                active
                  ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                  : 'border-white/10 bg-slate-950/50 text-slate-300 hover:border-white/25'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0 text-cyan-400" />
              <span>{scenario.label}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive Output */}
      <motion.div
        key={current.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mt-6 grid gap-6 lg:grid-cols-12"
      >
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-950/75 p-5 lg:col-span-8">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {current.sampleTitle}
              </span>
              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                Sample Data
              </span>
            </div>
            <div className="mt-3 rounded-xl border border-cyan-500/20 bg-[#040812] p-4 font-mono text-xs leading-relaxed text-cyan-100">
              {current.sampleInput}
            </div>
          </div>

          <div className="mt-5">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <ShieldAlert className="h-4 w-4" />
              Detected Heuristic Indicators
            </h4>
            <ul className="mt-2.5 space-y-2">
              {current.indicators.map((ind) => (
                <li
                  key={ind}
                  className="flex items-start gap-2 rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2 text-xs text-slate-200"
                >
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                  <span>{ind}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-950/75 p-6 lg:col-span-4">
          <RiskMeter
            score={current.score}
            riskLevel={current.riskLevel}
            size={150}
            label="Demo Heuristic Score"
          />
          <p className="mt-3 text-center text-[11px] text-slate-400">
            Heuristic scores are decision-support indicators, never automatic malware verdicts.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

