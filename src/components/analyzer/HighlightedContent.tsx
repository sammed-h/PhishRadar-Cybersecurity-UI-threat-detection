'use client';

import type { DetectedKeywordMatch } from '@/types/threat';

interface HighlightedContentProps {
  text: string;
  keywords: DetectedKeywordMatch[];
}

export function HighlightedContent({ text, keywords }: HighlightedContentProps) {
  if (!text) return null;

  // Flatten and sort non-overlapping character ranges
  const ranges: Array<{ start: number; end: number; keyword: string; severity: string }> = [];
  for (const kw of keywords) {
    for (const pos of kw.positions) {
      if (pos.start >= 0 && pos.end <= text.length && pos.end > pos.start) {
        ranges.push({
          start: pos.start,
          end: pos.end,
          keyword: kw.keyword,
          severity: kw.severity,
        });
      }
    }
  }

  ranges.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: typeof ranges = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (!last || r.start >= last.end) {
      merged.push(r);
    }
  }

  if (merged.length === 0) {
    return (
      <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-slate-300">
        {text}
      </pre>
    );
  }

  const segments: React.ReactNode[] = [];
  let cursor = 0;

  merged.forEach((r, idx) => {
    if (r.start > cursor) {
      segments.push(<span key={`plain-${idx}`}>{text.slice(cursor, r.start)}</span>);
    }
    const badgeClass =
      r.severity === 'high'
        ? 'bg-red-500/25 text-red-200 ring-1 ring-red-400/50'
        : r.severity === 'medium'
          ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/50'
          : 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40';

    segments.push(
      <mark
        key={`hl-${idx}`}
        title={`Matched pattern: ${r.keyword}`}
        className={`rounded px-1 py-0.5 font-semibold ${badgeClass}`}
      >
        {text.slice(r.start, r.end)}
      </mark>
    );
    cursor = r.end;
  });

  if (cursor < text.length) {
    segments.push(<span key="plain-tail">{text.slice(cursor)}</span>);
  }

  return (
    <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-slate-200">
      {segments}
    </pre>
  );
}

