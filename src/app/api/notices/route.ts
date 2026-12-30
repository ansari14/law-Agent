import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/db';

export const dynamic = 'force-dynamic';

const CATEGORY: Record<string, string> = {
  cheque_bounce: 'BANKING',
  salary_recovery: 'CORPORATE',
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { noticeType, data } = body;

    const category = CATEGORY[noticeType];
    if (!category) {
      return NextResponse.json({ ok: false, error: 'Invalid noticeType' }, { status: 400 });
    }

    const notice = await prisma.notice.create({
      data: {
        category,
        status: 'GENERATED',
        data: { noticeType, ...data },
      },
    });

    return NextResponse.json({ ok: true, id: notice.id }, { status: 201 });
  } catch (error) {
    console.error('Notice save error:', error);
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}