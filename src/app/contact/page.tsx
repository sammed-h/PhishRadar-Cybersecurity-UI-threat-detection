import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, ShieldAlert } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact & Incident Guidance',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="glass-panel space-y-5 rounded-3xl p-8 text-sm text-slate-300">
        <h1 className="text-3xl font-bold text-white">Contact & Security Guidance</h1>
        <p>
          Need help evaluating a suspicious campaign or deploying CyberShield AI in your own
          environment? Review our documentation or reach out to your organization&apos;s security
          operations team.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <Mail className="h-5 w-5 text-cyan-400" />
            <h2 className="mt-2 font-bold text-white">Security & Support</h2>
            <p className="mt-1 text-xs text-slate-400">
              security@cybershield-demo.local (configure your organization support address for
              production deployments).
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <ShieldAlert className="h-5 w-5 text-amber-400" />
            <h2 className="mt-2 font-bold text-white">Report Active Phishing</h2>
            <p className="mt-1 text-xs text-slate-400">
              Forward suspected phishing to your IT team or report directly to{' '}
              <Link href="/awareness" className="text-cyan-300 hover:underline">
                CISA / FTC guidance links
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

