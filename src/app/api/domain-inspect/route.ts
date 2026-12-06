import { NextResponse } from 'next/server';
import { z } from 'zod';
import { analyzeUrlAndDomain } from '@/lib/analyzer/domain-intel';
import { queryExternalThreatIntel } from '@/lib/analyzer/external-intel';
import { checkRateLimit, getClientIdentifier } from '@/lib/security/rate-limiter';

const domainSchema = z.object({
  target: z.string().trim().min(3, 'Enter a domain or URL to inspect.').max(2048),
  externalIntelConsent: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  const clientId = getClientIdentifier(request);
  const rate = checkRateLimit(`domain:${clientId}`, 25, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please retry shortly.' },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = domainSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid domain input.' },
        { status: 400 }
      );
    }

    const { domainResult, findings, score } = await analyzeUrlAndDomain(parsed.data.target, {
      performDns: true,
    });
    const externalResults = await queryExternalThreatIntel(
      [domainResult.rawUrl],
      parsed.data.externalIntelConsent
    );
    domainResult.externalIntel = {
      consented: parsed.data.externalIntelConsent,
      results: externalResults,
    };

    return NextResponse.json({
      domain: domainResult,
      findings,
      heuristicScore: score,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to inspect domain.' }, { status: 500 });
  }
}

