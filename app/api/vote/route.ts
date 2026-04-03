import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// POST change user vote status
// This is used to update the user's voting status after they have voted.
export async function POST(req: NextRequest) {
  const session = await auth();

  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const candidateId = Number(body?.candidateId);
  const txHash = typeof body?.txHash === 'string' ? body.txHash : undefined;

  if (!Number.isFinite(candidateId)) {
    return NextResponse.json(
      { error: 'candidateId is required' },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  });

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const election =
    (await prisma.electionSetting.findFirst({
      where: { isElectionActive: true },
      orderBy: { updatedAt: 'desc' },
      select: { id: true }
    })) || null;

  if (!election) {
    return NextResponse.json({ error: 'No active election' }, { status: 400 });
  }

  const existing = await prisma.electionVote.findUnique({
    where: {
      userId_electionId: {
        userId: user.id,
        electionId: election.id
      }
    },
    select: { id: true }
  });

  if (existing) {
    return NextResponse.json(
      { error: 'User has already voted in this election' },
      { status: 403 }
    );
  }

  await prisma.$transaction([
    prisma.electionVote.create({
      data: {
        userId: user.id,
        electionId: election.id,
        candidateId,
        ...(txHash ? { txHash } : {})
      }
    }),
    prisma.user.update({
      where: { id: user.id },
      data: { hasVoted: true }
    })
  ]);

  return NextResponse.json({ success: true }, { status: 200 });
}
