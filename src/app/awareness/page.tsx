import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, ExternalLink, MailWarning, ShieldCheck } from 'lucide-react';
import { ThinkBeforeYouClickSection } from '@/components/landing/ThinkBeforeYouClickSection';

export const metadata: Metadata = {
  title: 'Security Awareness Center — Think Before You Click',
  description:
    'Learn how phishing attacks work, how fake URLs deceive users, and how to protect passwords, OTPs, and financial accounts.',
};

const PHISHING_EXAMPLES = [
  {
    title: 'Fake Banking KYC Suspension SMS',
    sample:
      'ALERT: Your bank account will be blocked today. Complete KYC verification at http://sbi-kyc-update[.]top/verify and enter your OTP.',
    redFlags: [
      'Creates panic with "blocked today"',
      'Uses an unofficial .top domain with hyphenated brand keywords',
      'Asks for an OTP on an external form',
    ],
  },
  {
    title: 'Lookalike Cloud Login Email',
    sample:
      'Unusual login detected on your Microsoft 365 account. Click immediately: https://login.microsoft.com.auth-check[.]xyz/session',
    redFlags: [
      'Places "microsoft.com" inside a subdomain—the actual root domain is auth-check.xyz',
      'Pressures immediate sign-in via an untrusted link',
    ],
  },
  {
    title: 'Prize / Tax Refund Scam',
    sample:
      'Congratulations, you won a $500 reward! Update your payment details at http://198.51.100.42/claim within 12 hours.',
    redFlags: [
      'Unsolicited prize requiring payment details',
      'Raw IP address URL over unencrypted HTTP',
    ],
  },
];

const SAFETY_CHECKLIST = [
  'Verify the root domain right before the first single "/" before entering any password.',
  'Never share OTPs, 2FA codes, PINs, or CVVs with anyone over SMS, chat, or phone.',
  'Enable phishing-resistant MFA (passkeys or authenticator apps) on email and financial accounts.',
  'Navigate to banks and cloud portals directly via trusted bookmarks rather than email links.',
  'Inspect sender addresses carefully—display names are trivial to spoof.',
  'When in doubt, paste the message or URL into CyberShield AI before interacting with it.',
];

export default function AwarenessPage() {
  return (
    <div className="pb-16">
      <ThinkBeforeYouClickSection />

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Annotated Phishing Examples */}
          <div className="space-y-4 lg:col-span-7">
            <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
              <MailWarning className="h-6 w-6 text-amber-400" />
              Real-World Scam Patterns (Annotated Examples)
            </h2>
            {PHISHING_EXAMPLES.map((ex) => (
              <div key={ex.title} className="glass-panel rounded-2xl p-5">
                <h3 className="text-base font-bold text-white">{ex.title}</h3>
                <div className="mt-2.5 rounded-xl border border-red-500/20 bg-slate-950/80 p-3 font-mono text-xs text-red-200">
                  {ex.sample}
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  {ex.redFlags.map((flag) => (
                    <li key={flag} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Safety Checklist & Trusted Agencies */}
          <div className="space-y-6 lg:col-span-5">
            <div className="glass-panel rounded-2xl p-6">
              <h2 className="flex items-center gap-2 text-xl font-bold text-emerald-300">
                <ShieldCheck className="h-5 w-5" />
                Daily Cyber Safety Checklist
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-200">
                {SAFETY_CHECKLIST.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <Link
                  href="/analyzer"
                  className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-110"
                >
                  Practice Scanning in Threat Analyzer
                </Link>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-300">
                Trusted Official Resources
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-slate-300">
                <li>
                  <a
                    href="https://www.cisa.gov/secure-our-world/recognize-and-report-phishing"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-cyan-200 hover:underline"
                  >
                    CISA — Recognize and Report Phishing
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.ncsc.gov.uk/collection/phishing-scams"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-cyan-200 hover:underline"
                  >
                    NCSC UK — Phishing Scams Guidance
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-cyan-200 hover:underline"
                  >
                    FTC — How to Recognize & Avoid Phishing Scams
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

