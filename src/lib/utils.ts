import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { RiskLevel } from '@/types/threat';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getRiskStyles(level: RiskLevel) {
  switch (level) {
    case 'CRITICAL':
      return {
        badge: 'bg-red-500/15 text-red-300 border-red-500/40',
        text: 'text-red-400',
        ring: '#EF4444',
        glow: 'shadow-red-500/20',
      };
    case 'HIGH':
      return {
        badge: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
        text: 'text-orange-400',
        ring: '#F97316',
        glow: 'shadow-orange-500/20',
      };
    case 'MEDIUM':
      return {
        badge: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
        text: 'text-amber-400',
        ring: '#F59E0B',
        glow: 'shadow-amber-500/20',
      };
    case 'LOW':
    default:
      return {
        badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
        text: 'text-emerald-400',
        ring: '#10B981',
        glow: 'shadow-emerald-500/20',
      };
  }
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

