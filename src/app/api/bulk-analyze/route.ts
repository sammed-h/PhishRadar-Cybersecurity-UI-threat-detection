import { NextResponse } from 'next/server';
import { z } from 'zod';
import { analyzeThreatContent } from '@/lib/analyzer/engine';
import { logSecurityEvent } from '@/lib/security/logger';
import { checkRateLimit, getClientIdentifier } from '@/lib/security/rate-limiter';
import type { BulkUrlResultItem } from '@/types/threat';

const bulkSchema = z.object({
  urlsText: z
    .string()
    .trim()
    .min(3, 'Paste at least one URL to scan.')
    .max(20000, 'Bulk input exceeds maximum size.'),
  externalIntelConsent: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  const clientId = getClientIdentifier(request);
  const rate = checkRateLimit(`bulk:${clientId}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Bulk scan rate limit reached. Please retry shortly.' },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = bulkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid bulk URL input.' },
        { status: 400 }
      );
    }

    const rawLines = parsed.data.urlsText
      .split(/[\r\n,;]+/)
      .map((line) => line.trim())
      .filter((line) => line.length >= 4);

    const uniqueUrls = Array.from(new Set(rawLines)).slice(0, 25);
    if (uniqueUrls.length === 0) {
      return NextResponse.json({ error: 'No valid URL lines found.' }, { status: 400 });
    }

    const results: BulkUrlResultItem[] = [];
    for (const url of uniqueUrls) {
      const report = await analyzeThreatContent({
        content: url,
        inputType: 'url',
        externalIntelConsent: parsed.data.externalIntelConsent,
        aiAnalysisConsent: false,
        saveToHistory: false,
      });

      const primaryDomain = report.domainAnalyses[0]?.extractedDomain ?? url;
      const topFinding =
        report.findings[0]?.title ?? 'No significant heuristic indicators detected';

      results.push({
        url,
        domain: primaryDomain,
        riskScore: report.riskScore,
        riskLevel: report.riskLevel,
        classification: report.classification,
        indicatorCount: report.findings.filter((f) => f.points > 0).length,
        topFinding,
        report,
      });
    }

    logSecurityEvent('bulk_url_scan_completed', {
      urlCount: results.length,
      highOrCritical: results.filter((r) => r.riskLevel === 'HIGH' || r.riskLevel === 'CRITICAL')
        .length,
    });

    return NextResponse.json({
      count: results.length,
      results,
      truncated: rawLines.length > 25,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to process bulk URL scan.' }, { status: 500 });
  }
}

