import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const notices = await prisma.notice.count();
    return NextResponse.json({ ok: true, notices });
  } catch (error) {
    console.error('DB check failed:', error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
