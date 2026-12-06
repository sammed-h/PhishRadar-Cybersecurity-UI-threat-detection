'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Lock, ShieldCheck, Wifi } from 'lucide-react';

export function AnimatedShield() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative mx-auto flex h-[320px] w-[320px] items-center justify-center sm:h-[380px] sm:w-[380px]">
      {/* Outer Pulse Ring */}
      <motion.div
        className="absolute inset-4 rounded-full border border-cyan-400/20"
        animate={shouldReduceMotion ? undefined : { scale: [1, 1.06, 1], opacity: [0.35, 0.7, 0.35] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Dashed Rotating Orbit Ring */}
      <motion.div
        className="absolute inset-10 rounded-full border border-dashed border-cyan-400/35"
        animate={shouldReduceMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      />

      {/* Counter-Rotating Purple Accent Ring */}
      <motion.div
        className="absolute inset-16 rounded-full border border-violet-400/25"
        animate={shouldReduceMotion ? undefined : { rotate: -360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      />

      {/* Radar Sweep */}
      {!shouldReduceMotion && (
        <motion.div
          className="absolute inset-10 rounded-full"
          style={{
            background:
              'conic-gradient(from 0deg, rgba(0,229,255,0.22) 0deg, rgba(0,229,255,0.03) 55deg, transparent 95deg)',
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
        />
      )}

      {/* Network Connection Nodes */}
      <svg
        viewBox="0 0 360 360"
        className="absolute inset-0 h-full w-full opacity-75"
        aria-hidden="true"
      >
        <line x1="56" y1="90" x2="180" y2="180" stroke="rgba(0,229,255,0.25)" strokeWidth="1" />
        <line x1="306" y1="100" x2="180" y2="180" stroke="rgba(16,185,129,0.25)" strokeWidth="1" />
        <line x1="72" y1="278" x2="180" y2="180" stroke="rgba(139,92,246,0.28)" strokeWidth="1" />
        <line x1="292" y1="268" x2="180" y2="180" stroke="rgba(0,229,255,0.25)" strokeWidth="1" />
        <circle cx="56" cy="90" r="4" fill="#00E5FF" />
        <circle cx="306" cy="100" r="4" fill="#10B981" />
        <circle cx="72" cy="278" r="4" fill="#8B5CF6" />
        <circle cx="292" cy="268" r="4" fill="#00E5FF" />
      </svg>

      {/* Floating Status Badges */}
      <motion.div
        className="glass-panel absolute left-1 top-10 flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-cyan-200"
        animate={shouldReduceMotion ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Wifi className="h-3 w-3 text-cyan-400" />
        URL & DNS Guard
      </motion.div>

      <motion.div
        className="glass-panel absolute bottom-10 right-0 flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-emerald-200"
        animate={shouldReduceMotion ? undefined : { y: [0, 6, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
      >
        <Lock className="h-3 w-3 text-emerald-400" />
        Zero-Execution Sandbox
      </motion.div>

      {/* Core Glassmorphic Shield */}
      <motion.div
        className="relative flex h-36 w-36 items-center justify-center rounded-3xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/15 via-[#0A1329]/90 to-violet-500/15 shadow-[0_0_60px_rgba(0,229,255,0.25)] backdrop-blur-xl"
        animate={shouldReduceMotion ? undefined : { scale: [1, 1.03, 1] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ShieldCheck className="h-16 w-16 text-cyan-300 drop-shadow-[0_0_18px_rgba(0,229,255,0.65)]" />
      </motion.div>
    </div>
  );
}

