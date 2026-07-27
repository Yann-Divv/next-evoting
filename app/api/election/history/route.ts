import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const elections = await prisma.electionSetting.findMany({
      orderBy: { createdAt: 'desc' }
    });

    // Map database fields to the structure expected by the frontend
    const history = elections.map((election) => ({
      id: election.id,
      name: election.name,
      isElectionActive: election.isElectionActive,
      candidateIds: election.candidateIds,
      contractAddress: election.contractAddress,
      schedule: {
        from: election.scheduleFrom,
        to: election.scheduleTo
      },
      year: election.scheduleFrom
        ? new Date(election.scheduleFrom).getFullYear()
        : new Date(election.createdAt).getFullYear()
    }));

    return NextResponse.json(history);
  } catch (error) {
    console.error('Failed to fetch election history', error);
    return NextResponse.json(
      { error: 'Failed to fetch history' },
      { status: 500 }
    );
  }
}
