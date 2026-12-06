import { NextResponse } from 'next/server';
import { getClearSessionCookieConfig } from '@/lib/auth/session';

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(getClearSessionCookieConfig());
  return response;
}

