import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getSessionCookieConfig,
  hashPassword,
  sanitizeUser,
  signSessionToken,
} from '@/lib/auth/session';
import { logSecurityEvent } from '@/lib/security/logger';
import { checkRateLimit, getClientIdentifier } from '@/lib/security/rate-limiter';
import { createUser, findUserByEmail } from '@/lib/storage/db';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
});

export async function POST(request: Request) {
  const clientId = getClientIdentifier(request);
  const rate = checkRateLimit(`register:${clientId}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Too many registration attempts.' }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid registration details.' },
        { status: 400 }
      );
    }

    const existing = findUserByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const user = createUser({
      id: crypto.randomUUID(),
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      role: 'analyst',
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(parsed.data.password),
      preferences: {
        defaultExternalIntelConsent: false,
        defaultAiAnalysisConsent: false,
        redactSensitiveInExports: true,
      },
    });

    const token = signSessionToken(user.id);
    const response = NextResponse.json({ user: sanitizeUser(user) }, { status: 201 });
    response.cookies.set(getSessionCookieConfig(token));

    logSecurityEvent('user_registered', { userId: user.id });
    return response;
  } catch {
    return NextResponse.json({ error: 'Unable to create account.' }, { status: 500 });
  }
}

