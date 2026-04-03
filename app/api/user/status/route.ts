// app/api/user/vote-status/route.ts
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET status user has already voted
export async function GET() {
  const session = await auth();

  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, email: true, emailVerified: true, status: true }
  });

  const election =
    (await prisma.electionSetting.findFirst({
      where: { isElectionActive: true },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, name: true }
    })) || null;

  const hasVoted =
    user?.id && election?.id
      ? Boolean(
          await prisma.electionVote.findUnique({
            where: {
              userId_electionId: {
                userId: user.id,
                electionId: election.id
              }
            },
            select: { id: true }
          })
        )
      : false;

  return NextResponse.json({
    email: user?.email ?? '',
    hasVoted,
    emailVerified: user?.emailVerified ?? false,
    status: user?.status ?? 'Not Verified',
    election: election ? { id: election.id, name: election.name } : null
  });

  // return NextResponse.json(user);
}
