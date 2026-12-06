'use client';

import { useState } from 'react';
import { Globe, Layers, Mail, MessageSquareWarning, Wrench } from 'lucide-react';
import { ThreatAnalyzerWorkspace } from '@/components/analyzer/ThreatAnalyzerWorkspace';
import { BulkUrlScanner } from '@/components/tools/BulkUrlScanner';
import { DomainInspector } from '@/components/tools/DomainInspector';
import { cn } from '@/lib/utils';

type ToolTab = 'bulk' | 'email' | 'domain' | 'scam';

const TOOL_TABS: Array<{
  id: ToolTab;
  title: string;
  subtitle: string;
  icon: typeof Layers;
}> = [
  {
    id: 'bulk',
    title: 'Bulk URL Scanner',
    subtitle: 'Batch inspect up to 25 links individually',
    icon: Layers,
  },
  {
    id: 'email',
    title: 'Email Phishing Detector',
    subtitle: 'Analyze sender, reply-to, subject, and body',
    icon: Mail,
  },
  {
    id: 'domain',
    title: 'Domain Inspector',
    subtitle: 'Syntax, punycode, DNS, and reputation',
    icon: Globe,
  },
  {
    id: 'scam',
    title: 'Scam Message Detector',
    subtitle: 'SMS, WhatsApp-style, and social scams',
    icon: MessageSquareWarning,
  },
];

export default function ToolsPage() {
  const [activeTab, setActiveTab] = useState<ToolTab>('bulk');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
          <Wrench className="h-3.5 w-3.5" />
          SPECIALIZED SECURITY SUITE
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Security Tools
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Focused diagnostic utilities for batch URL triage, email spoofing checks, domain
          forensics, and SMS/social scam message detection.
        </p>
      </div>

      {/* Tool Selector */}
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TOOL_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'glass-panel flex flex-col items-start rounded-2xl p-4 text-left transition',
                active
                  ? 'border-cyan-400/60 bg-cyan-500/15 shadow-[0_0_24px_rgba(0,229,255,0.16)]'
                  : 'hover:border-cyan-400/30'
              )}
            >
              <Icon className={cn('h-5 w-5', active ? 'text-cyan-300' : 'text-slate-400')} />
              <div className="mt-3 text-sm font-bold text-white">{tab.title}</div>
              <div className="mt-1 text-xs text-slate-400">{tab.subtitle}</div>
            </button>
          );
        })}
      </div>

      {activeTab === 'bulk' && <BulkUrlScanner />}
      {activeTab === 'domain' && <DomainInspector />}
      {activeTab === 'email' && (
        <ThreatAnalyzerWorkspace
          key="email-tool"
          initialInputType="email"
          initialContent="Urgent action required: Unusual login detected on your account. Verify your account within 24 hours at http://microsoft-auth-verify.xyz/login or your password will expire."
        />
      )}
      {activeTab === 'scam' && (
        <ThreatAnalyzerWorkspace
          key="scam-tool"
          initialInputType="sms"
          initialContent="Congratulations, you won a Free Gift reward! Bank account blocked until KYC verification required. Reply with your OTP verification code or click https://bit.ly/claim-now"
        />
      )}
    </div>
  );
}

