'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  AlertOctagon,
  BookOpen,
  ExternalLink,
  KeyRound,
  Link2Off,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { VERIFIED_AWARENESS_STATS } from '@/lib/demo-data';

const LESSON_MODULES = [
  {
    id: 'phishing',
    title: '1. How Phishing Attacks Work',
    duration: '01:20 Concept',
    icon: AlertOctagon,
    summary:
      'Attackers imitate trusted banks, cloud apps, or delivery services and manufacture urgency—claiming an account will be locked unless you sign in immediately.',
    checklist: [
      'Pause whenever a message demands action "within 24 hours" or threatens immediate account closure.',
      'Check the actual sender domain—not just the display name.',
      'Open the official app or type the trusted website address manually instead of clicking message links.',
    ],
  },
  {
    id: 'fake-urls',
    title: '2. How Fake URLs & Lookalike Domains Trick Users',
    duration: '01:45 Concept',
    icon: Link2Off,
    summary:
      'Deceptive links rely on typosquatting (paypa1.com), misleading subdomains (paypal.com.verify-login.xyz), URL shorteners, or internationalized punycode lookalikes.',
    checklist: [
      'Read the domain right before the first single "/" (the root domain + TLD).',
      'Watch for hyphenated brand combinations like "brand-support-login.top".',
      'Treat shortened links and unencrypted http:// login pages as high-caution.',
    ],
  },
  {
    id: 'otp-protection',
    title: '3. Why OTPs & Passwords Must Never Be Shared',
    duration: '01:15 Concept',
    icon: KeyRound,
    summary:
      'Legitimate banks, support engineers, and government agencies will never ask you to read back a one-time password (OTP), PIN, or full password over chat, phone, or email.',
    checklist: [
      'Never share 2FA or OTP codes with anyone claiming to "cancel" a fraudulent transaction.',
      'Use unique passwords via a password manager and enable phishing-resistant MFA (passkeys / hardware keys).',
      'If you suspect compromise, change your password immediately from the official site and contact your provider directly.',
    ],
  },
];

export function ThinkBeforeYouClickSection() {
  const [activeLessonId, setActiveLessonId] = useState(LESSON_MODULES[0].id);
  const [playingDemo, setPlayingDemo] = useState(false);

  const activeLesson =
    LESSON_MODULES.find((m) => m.id === activeLessonId) ?? LESSON_MODULES[0];

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <BookOpen className="h-3.5 w-3.5" />
            SECURITY AWARENESS CENTER
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Think Before You Click.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Technology stops known patterns, while human awareness stops novel social engineering.
            Explore verified guidance from CISA and NCSC alongside interactive threat walk-throughs.
          </p>
        </div>

        <Link
          href="/awareness"
          className="inline-flex items-center gap-2 self-start rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-2.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
        >
          Open Full Awareness Center
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Verified Source Statistics */}
      <div className="mb-10 grid gap-5 md:grid-cols-3">
        {VERIFIED_AWARENESS_STATS.map((item) => (
          <div key={item.stat} className="glass-panel glass-panel-hover rounded-2xl p-6">
            <div className="font-mono text-3xl font-bold text-cyan-300">{item.stat}</div>
            <div className="mt-1 text-sm font-semibold text-white">{item.label}</div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.detail}</p>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300 hover:underline"
            >
              Source: {item.source}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        ))}
      </div>

      {/* Interactive Video Concept & Educational Walkthrough */}
      <div className="glass-panel grid gap-6 rounded-3xl p-6 lg:grid-cols-12 lg:p-8">
        {/* Polished Educational Player Placeholder / Animated Concept */}
        <div className="flex flex-col justify-between rounded-2xl border border-cyan-500/20 bg-[#040812] p-5 lg:col-span-7">
          <div className="relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#071127] via-[#050914] to-[#110c26] p-6 text-center">
            {/* Animated Scanner Sweep Overlay */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400/80 to-transparent"
              animate={playingDemo ? { top: ['5%', '95%', '5%'] } : { top: '50%' }}
              transition={
                playingDemo ? { duration: 3.5, repeat: Infinity, ease: 'easeInOut' } : undefined
              }
            />

            <div className="relative z-10 max-w-md space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/40 bg-cyan-500/15 shadow-[0_0_30px_rgba(0,229,255,0.25)]">
                <activeLesson.icon className="h-7 w-7 text-cyan-300" />
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-cyan-400">
                Interactive Awareness Briefing • {activeLesson.duration}
              </div>
              <h3 className="text-lg font-bold text-white sm:text-xl">{activeLesson.title}</h3>
              <p className="text-xs leading-relaxed text-slate-300">{activeLesson.summary}</p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPlayingDemo((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110"
                >
                  <Play className="h-3.5 w-3.5" />
                  {playingDemo ? 'Pause Animated Briefing' : 'Play Animated Concept'}
                </button>
                <a
                  href="https://www.cisa.gov/secure-our-world/recognize-and-report-phishing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-400/40"
                >
                  CISA Phishing Guide
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>
              Official external training: CISA Secure Our World & NCSC Phishing Guidance
            </span>
            <span className="text-emerald-300">Zero external tracking</span>
          </div>
        </div>

        {/* Lesson Modules & Checklist */}
        <div className="flex flex-col justify-between space-y-4 lg:col-span-5">
          <div className="space-y-2">
            {LESSON_MODULES.map((lesson) => {
              const Icon = lesson.icon;
              const selected = lesson.id === activeLesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonId(lesson.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition ${
                    selected
                      ? 'border-cyan-400/55 bg-cyan-500/15 text-white'
                      : 'border-white/10 bg-slate-950/60 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0 text-cyan-400" />
                    <span className="text-xs font-semibold sm:text-sm">{lesson.title}</span>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-slate-400">
                    {lesson.duration}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              Key Protection Checklist
            </h4>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-200">
              {activeLesson.checklist.map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

