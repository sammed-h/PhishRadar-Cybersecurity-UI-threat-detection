import { NextResponse } from 'next/server';
import { z } from 'zod';
import { analyzeThreatContent } from '@/lib/analyzer/engine';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { logSecurityEvent } from '@/lib/security/logger';
import { checkRateLimit, getClientIdentifier } from '@/lib/security/rate-limiter';
import { saveAnalysisRecord } from '@/lib/storage/db';

const analyzeSchema = z.object({
  content: z
    .string()
    .trim()
    .min(3, 'Please provide at least 3 characters to analyze.')
    .max(25000, 'Input exceeds the 25,000-character limit.'),
  inputType: z.enum(['url', 'text', 'email', 'sms', 'message']).default('text'),
  externalIntelConsent: z.boolean().optional().default(false),
  aiAnalysisConsent: z.boolean().optional().default(false),
  saveToHistory: z.boolean().optional().default(true),
  emailMetadata: z
    .object({
      senderEmail: z.string().max(320).optional(),
      replyToEmail: z.string().max(320).optional(),
      subject: z.string().max(500).optional(),
      attachmentNames: z.string().max(500).optional(),
    })
    .optional(),
});

export async function POST(request: Request) {
  const clientId = getClientIdentifier(request);
  const rate = checkRateLimit(`analyze:${clientId}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait before submitting more scans.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(rate.retryAfterSeconds),
          'X-RateLimit-Remaining': '0',
        },
      }
    );
  }

  try {
    const body = await request.json();
    const parsed = analyzeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? 'Invalid analysis request payload.',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const report = await analyzeThreatContent(parsed.data);

    const user = await getAuthenticatedUser();
    let saved = false;
    if (user && parsed.data.saveToHistory) {
      saveAnalysisRecord({
        id: report.id,
        userId: user.id,
        createdAt: report.createdAt,
        inputType: report.inputType,
        redactedPreview: report.redactedPreview,
        riskScore: report.riskScore,
        riskLevel: report.riskLevel,
        classification: report.classification,
        report,
      });
      saved = true;
    }

    logSecurityEvent('threat_analysis_completed', {
      inputType: report.inputType,
      riskLevel: report.riskLevel,
      riskScore: report.riskScore,
      domainCount: report.domainAnalyses.length,
      externalConsented: parsed.data.externalIntelConsent,
      savedToHistory: saved,
    });

    return NextResponse.json(
      { report, savedToHistory: saved },
      {
        headers: {
          'X-RateLimit-Remaining': String(rate.remaining),
        },
      }
    );
  } catch (error) {
    logSecurityEvent('threat_analysis_error', {
      message: error instanceof Error ? error.message : 'Unknown error',
    });
    return NextResponse.json(
      { error: 'Failed to analyze submitted content safely.' },
      { status: 500 }
    );
  }
}

