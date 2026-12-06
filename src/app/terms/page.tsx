import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="glass-panel space-y-4 rounded-3xl p-8 text-sm leading-relaxed text-slate-300">
        <h1 className="text-3xl font-bold text-white">Terms of Service</h1>
        <p>
          CyberShield AI provides heuristic threat-pattern analysis and educational cybersecurity
          tooling for defensive use only.
        </p>
        <p>
          <strong className="text-white">Advisory Nature of Scores:</strong> Heuristic risk scores
          (0–100) and phishing likelihood estimates are decision-support indicators, not guaranteed
          malware verdicts or legal determinations. Always verify critical communications through
          independent trusted channels.
        </p>
      </div>
    </div>
  );
}

