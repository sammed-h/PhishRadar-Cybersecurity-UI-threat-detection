import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedUser, sanitizeUser } from '@/lib/auth/session';
import { updateUserProfile } from '@/lib/storage/db';

export async function GET() {
  const user = await getAuthenticatedUser();
  return NextResponse.json({ user });
}

const patchSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  preferences: z
    .object({
      defaultExternalIntelConsent: z.boolean().optional(),
      defaultAiAnalysisConsent: z.boolean().optional(),
      redactSensitiveInExports: z.boolean().optional(),
    })
    .optional(),
});

export async function PATCH(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid profile update payload.' }, { status: 400 });
    }

    const updated = updateUserProfile(user.id, {
      name: parsed.data.name,
      preferences: parsed.data.preferences
        ? { ...user.preferences, ...parsed.data.preferences }
        : undefined,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
    }

    return NextResponse.json({ user: sanitizeUser(updated) });
  } catch {
    return NextResponse.json({ error: 'Failed to update profile.' }, { status: 500 });
  }
}

