import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getSessionCookieConfig,
  sanitizeUser,
  signSessionToken,
  verifyPassword,
} from '@/lib/auth/session';
import { logSecurityEvent } from '@/lib/security/logger';
import { checkRateLimit, getClientIdentifier } from '@/lib/security/rate-limiter';
import { findUserByEmail } from '@/lib/storage/db';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export async function POST(request: Request) {
  const clientId = getClientIdentifier(request);
  const rate = checkRateLimit(`login:${clientId}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Too many login attempts. Retry shortly.' }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid login credentials.' },
        { status: 400 }
      );
    }

    const user = findUserByEmail(parsed.data.email);
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      logSecurityEvent('user_login_failed', { reason: 'invalid_credentials' });
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const token = signSessionToken(user.id);
    const response = NextResponse.json({ user: sanitizeUser(user) });
    response.cookies.set(getSessionCookieConfig(token));

    logSecurityEvent('user_logged_in', { userId: user.id });
    return response;
  } catch {
    return NextResponse.json({ error: 'Login failed.' }, { status: 500 });
  }
}

