import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

const CATEGORY = {
  cheque_bounce: 'BANKING',
  salary_recovery: 'CORPORATE',
} as const;

export async function POST(req: Request) {
  try {
    const { noticeType, data } = await req.json();
    const category = CATEGORY[noticeType as keyof typeof CATEGORY];

    if (!category || !data) {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const notice = await prisma.notice.create({
      data: { category, status: 'GENERATED', data: { noticeType, ...data } },
    });

    return NextResponse.json({ id: notice.id }, { status: 201 });
  } catch (error) {
    console.error('Notice save failed:', error);
    return NextResponse.json({ error: 'Save failed' }, { status: 500 });
  }
}
