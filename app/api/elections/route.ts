import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const elections = await prisma.electionSetting.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      isElectionActive: true,
      scheduleFrom: true,
      scheduleTo: true,
      createdAt: true,
      updatedAt: true
    }
  });

  return NextResponse.json(elections);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = typeof body?.name === 'string' ? body.name.trim() : '';

  if (!name) {
    return NextResponse.json(
      { error: 'Nama Election wajib diisi.' },
      { status: 400 }
    );
  }

  const election = await prisma.electionSetting.create({
    data: {
      name,
      isElectionActive: false
    },
    select: {
      id: true,
      name: true,
      isElectionActive: true,
      scheduleFrom: true,
      scheduleTo: true,
      createdAt: true,
      updatedAt: true
    }
  });

  return NextResponse.json(election, { status: 201 });
}
