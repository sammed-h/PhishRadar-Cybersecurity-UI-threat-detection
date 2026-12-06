'use client';

import { motion, useReducedMotion } from 'framer-motion';

const PARTICLES = [
  { id: 1, x: '12%', y: '18%', size: 3, duration: 9, delay: 0 },
  { id: 2, x: '28%', y: '72%', size: 2, duration: 12, delay: 1.5 },
  { id: 3, x: '46%', y: '24%', size: 3, duration: 10, delay: 0.8 },
  { id: 4, x: '68%', y: '64%', size: 2, duration: 13, delay: 2.1 },
  { id: 5, x: '84%', y: '20%', size: 3, duration: 11, delay: 0.4 },
  { id: 6, x: '91%', y: '78%', size: 2, duration: 14, delay: 1.2 },
  { id: 7, x: '19%', y: '48%', size: 2, duration: 11, delay: 2.8 },
  { id: 8, x: '58%', y: '84%', size: 3, duration: 10, delay: 1.9 },
];

export function CyberBackground() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Cyber Grid */}
      <div className="cyber-grid-bg absolute inset-0 opacity-75" />

      {/* Radial Ambient Gradients */}
      <div className="absolute -top-48 left-1/4 h-[520px] w-[520px] rounded-full bg-cyan-500/10 blur-[140px]" />
      <div className="absolute top-1/3 -right-32 h-[460px] w-[460px] rounded-full bg-violet-600/10 blur-[140px]" />
      <div className="absolute -bottom-40 left-1/3 h-[420px] w-[420px] rounded-full bg-emerald-500/8 blur-[130px]" />

      {/* Floating Digital Particles */}
      {!shouldReduceMotion &&
        PARTICLES.map((p) => (
          <motion.span
            key={p.id}
            style={{ left: p.x, top: p.y, width: p.size, height: p.size }}
            className="absolute rounded-full bg-cyan-400/60 shadow-[0_0_10px_rgba(0,229,255,0.75)]"
            animate={{
              y: [0, -28, 0],
              opacity: [0.25, 0.85, 0.25],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
    </div>
  );
}

