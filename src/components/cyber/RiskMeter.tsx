'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getRiskStyles } from '@/lib/utils';
import type { RiskLevel } from '@/types/threat';

interface RiskMeterProps {
  score: number;
  riskLevel: RiskLevel;
  size?: number;
  label?: string;
}

export function RiskMeter({
  score,
  riskLevel,
  size = 164,
  label = 'Heuristic Risk Score',
}: RiskMeterProps) {
  const [displayScore, setDisplayScore] = useState(0);
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const styles = getRiskStyles(riskLevel);

  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  useEffect(() => {
    let frame = 0;
    const duration = 650;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(eased * clamped));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [clamped]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.14)"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={styles.ring}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            style={{
              filter: `drop-shadow(0 0 8px ${styles.ring}66)`,
            }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`font-mono text-4xl font-bold tracking-tight ${styles.text}`}>
            {displayScore}
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            / 100
          </span>
        </div>
      </div>

      <span
        className={`mt-3 inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold tracking-wider ${styles.badge}`}
      >
        {riskLevel} RISK
      </span>
      <span className="mt-1 text-[11px] text-slate-400">{label}</span>
    </div>
  );
}

