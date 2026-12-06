import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { deleteUserHistoryRecord, getUserHistory } from '@/lib/storage/db';

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, records: [] });
  }
  const records = getUserHistory(user.id);
  return NextResponse.json({ authenticated: true, records });
}

export async function DELETE(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Record id is required.' }, { status: 400 });
  }
  const removed = deleteUserHistoryRecord(user.id, id);
  if (!removed) {
    return NextResponse.json({ error: 'Record not found.' }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}

