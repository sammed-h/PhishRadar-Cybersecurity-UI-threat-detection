import Link from 'next/link';
import { Code2, Shield } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-cyan-500/15 bg-[#040812]/95">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/15">
                <Shield className="h-5 w-5 text-cyan-300" />
              </div>
              <span className="text-lg font-bold tracking-tight text-white">
                CyberShield <span className="text-cyan-400">AI</span>
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              AI-powered threat analysis workspace built to detect suspicious URLs, deceptive
              domains, high-risk keywords, and phishing tactics safely without executing untrusted
              links.
            </p>
            <p className="mt-3 text-xs font-semibold tracking-wider text-cyan-300/90 uppercase">
              Detect Smarter. Browse Safer. Stay Protected.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-slate-200 uppercase">
              Platform
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/#features" className="transition hover:text-cyan-300">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/analyzer" className="transition hover:text-cyan-300">
                  Threat Analyzer
                </Link>
              </li>
              <li>
                <Link href="/tools" className="transition hover:text-cyan-300">
                  Security Tools
                </Link>
              </li>
              <li>
                <Link href="/awareness" className="transition hover:text-cyan-300">
                  Security Awareness
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="transition hover:text-cyan-300">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-slate-200 uppercase">
              Company & Trust
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/about" className="transition hover:text-cyan-300">
                  About
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition hover:text-cyan-300">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition hover:text-cyan-300">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-cyan-300">
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/topics/phishing-detection"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition hover:text-cyan-300"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CyberShield AI. Heuristic scores are decision-support estimates, not guaranteed verdicts.</p>
          <p>Zero-execution analysis • Server-side secret isolation</p>
        </div>
      </div>
    </footer>
  );
}
