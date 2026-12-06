import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="glass-panel space-y-4 rounded-3xl p-8 text-sm leading-relaxed text-slate-300">
        <h1 className="text-3xl font-bold text-white">Privacy Policy</h1>
        <p>
          CyberShield AI is built with privacy-conscious inspection defaults. One-time threat
          analyses do not require an account and are processed on the server without permanently
          storing raw unredacted payloads.
        </p>
        <p>
          <strong className="text-white">External Threat Intelligence Consent:</strong> Submitted URLs
          are never sent to external reputation APIs (Google Safe Browsing, VirusTotal, URLhaus)
          unless you explicitly opt in via the consent toggle.
        </p>
        <p>
          <strong className="text-white">Redacted Storage & Logs:</strong> Server logs and saved
          history previews automatically redact email prefixes, sensitive query tokens, and long
          numeric identifiers.
        </p>
      </div>
    </div>
  );
}

