import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const totalVoters = await prisma.user.count({
      where: { role: 'user' }
    });

    const activeElection = await prisma.electionSetting.findFirst({
      where: { isElectionActive: true },
      orderBy: { updatedAt: 'desc' },
      select: { id: true }
    });

    let votedCount = 0;
    if (activeElection) {
      votedCount = await prisma.electionVote.count({
        where: { electionId: activeElection.id }
      });
    }

    return NextResponse.json({
      totalVoters,
      votedCount
    });
  } catch (error) {
    console.error('Error fetching turnout data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch turnout data' },
      { status: 500 }
    );
  }
}
