'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Cpu,
  FileSearch,
  Globe,
  History,
  Link2,
  MailWarning,
  ScanSearch,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AnimatedShield } from '@/components/cyber/AnimatedShield';
import { ThreatDetectionPreview } from '@/components/landing/ThreatDetectionPreview';
import { ThinkBeforeYouClickSection } from '@/components/landing/ThinkBeforeYouClickSection';

const FEATURES = [
  {
    title: 'AI-Powered Threat Analysis',
    description:
      'Modular triage engine combining deterministic rules with optional server-side AI contextual assessment.',
    icon: Cpu,
    accent: 'text-cyan-300',
  },
  {
    title: 'Suspicious URL Detection',
    description:
      'Flags IP literals, URL shorteners, unencrypted HTTP login links, open redirects, and percent-encoded obfuscation.',
    icon: Link2,
    accent: 'text-emerald-300',
  },
  {
    title: 'Phishing Message Detection',
    description:
      'Uncovers urgency pressure tactics, credential harvesting language, fake billing notices, and unexpected OTP requests.',
    icon: MailWarning,
    accent: 'text-violet-300',
  },
  {
    title: 'Deceptive Domain Detection',
    description:
      'Identifies misspelled lookalikes, IDN/punycode homographs, excessive subdomains, and DNS A/MX/TXT records.',
    icon: Globe,
    accent: 'text-cyan-300',
  },
  {
    title: 'High-Risk Keyword Scanner',
    description:
      'Highlights high-signal phishing phrases directly inside your submitted text with severity indicators.',
    icon: FileSearch,
    accent: 'text-amber-300',
  },
  {
    title: 'Real-Time Risk Insights',
    description:
      'Generates calibrated 0–100 heuristic risk meters, category breakdowns, and actionable remediation steps.',
    icon: Activity,
    accent: 'text-emerald-300',
  },
  {
    title: 'Security Awareness Center',
    description:
      'Interactive educational briefings, phishing red flags, and verified safety checklists backed by CISA and NCSC.',
    icon: BookOpen,
    accent: 'text-cyan-300',
  },
  {
    title: 'Analysis History',
    description:
      'Optional account sign-in lets you store redacted scan reports, revisit findings, and export PDF briefings.',
    icon: History,
    accent: 'text-violet-300',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Paste Suspicious Text or URL',
    description:
      'Submit URLs, emails, SMS messages, social chats, or upload a .txt file. All input is treated strictly as untrusted text—never executed or visited.',
  },
  {
    step: '02',
    title: 'AI & Heuristic Engine Analyzes Patterns',
    description:
      'CyberShield AI parses domains, checks punycode and lookalikes, scans high-risk keywords, queries DNS, and optionally checks consented threat intel.',
  },
  {
    step: '03',
    title: 'Receive a Detailed Security Report',
    description:
      'Inspect an interactive risk score meter, highlighted keywords, domain intelligence, clear limitations, and downloadable PDF guidance.',
  },
];

const VISUAL_SHOWCASE = [
  {
    title: 'Zero-Execution Digital Shield',
    subtitle: 'Safe URL & payload inspection without opening links.',
    image: '/images/digital-shield.jpg',
  },
  {
    title: 'AI Threat Intelligence Core',
    subtitle: 'Correlates domain syntax, keywords, and social-engineering cues.',
    image: '/images/ai-intelligence.jpg',
  },
  {
    title: 'Phishing Interception Radar',
    subtitle: 'Surfaces spoofed senders, redirects, and credential traps.',
    image: '/images/phishing-visualization.jpg',
  },
  {
    title: 'Enterprise Digital Firewall',
    subtitle: 'Server-side API isolation with user-consented reputation checks.',
    image: '/images/digital-firewall.jpg',
  },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Detect Smarter. Browse Safer. Stay Protected.
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your Digital Safety{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-violet-400 bg-clip-text text-transparent">
                Starts Here.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Detect suspicious links, uncover phishing attempts, and identify digital threats
              before they reach you. Inspect URLs, emails, SMS alerts, and deceptive domains inside
              a zero-execution threat intelligence workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/analyzer"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-cyan-500 to-emerald-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_32px_rgba(0,229,255,0.38)] transition hover:brightness-110"
              >
                <ScanSearch className="h-4 w-4" />
                Analyze a Threat
              </Link>

              <Link
                href="/tools"
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-cyan-300 hover:bg-cyan-500/10"
              >
                Explore Security Tools
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Live-looking Demo Telemetry Strip (Clearly Labeled Demo Data) */}
            <div className="mt-10 grid gap-3 rounded-2xl border border-white/10 bg-slate-950/75 p-4 backdrop-blur-xl sm:grid-cols-3">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  Demo Live Feed
                </div>
                <div className="mt-1 font-mono text-xs text-slate-200">
                  paypa1-verify[.]xyz → <span className="text-red-400">87/100</span>
                </div>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Pattern Engines Active
                </div>
                <div className="mt-1 font-mono text-xs text-emerald-300">
                  URL • IDN • Keywords • DNS
                </div>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Execution Safety
                </div>
                <div className="mt-1 flex items-center gap-1 font-mono text-xs text-slate-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  Links Never Opened
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <AnimatedShield />
          </motion.div>
        </div>
      </section>

      {/* THREAT DETECTION PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ThreatDetectionPreview />
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
            ENTERPRISE DETECTION SUITE
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Multi-Layer Cybersecurity Intelligence
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Every scan combines structural URL forensics, lookalike brand detection, keyword
            scoring, and optional consented threat-intelligence lookups.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="glass-panel glass-panel-hover rounded-2xl p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-slate-900/80">
                  <Icon className={`h-5 w-5 ${feat.accent}`} />
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{feat.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{feat.description}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Custom AI Visual Showcase */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VISUAL_SHOWCASE.map((card) => (
            <div
              key={card.title}
              className="glass-panel glass-panel-hover group overflow-hidden rounded-2xl"
            >
              <div className="relative aspect-video overflow-hidden">
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050914] via-transparent to-transparent" />
              </div>
              <div className="p-4">
                <h4 className="text-sm font-bold text-white">{card.title}</h4>
                <p className="mt-1 text-xs text-slate-400">{card.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-8 sm:p-12">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
              3-STEP WORKFLOW
            </span>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">How CyberShield AI Works</h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.1 }}
                className="relative rounded-2xl border border-cyan-500/20 bg-slate-950/75 p-6"
              >
                <span className="font-mono text-2xl font-bold text-cyan-400">{item.step}</span>
                <h3 className="mt-3 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECURITY AWARENESS: THINK BEFORE YOU CLICK */}
      <ThinkBeforeYouClickSection />
    </div>
  );
}
