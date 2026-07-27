import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');

  const setting = id
    ? await prisma.electionSetting.findUnique({ where: { id } })
    : (await prisma.electionSetting.findFirst({
        where: { isElectionActive: true },
        orderBy: { updatedAt: 'desc' }
      })) ||
      (await prisma.electionSetting.findFirst({
        orderBy: { updatedAt: 'desc' }
      }));

  return NextResponse.json({
    id: setting?.id ?? null,
    name: setting?.name ?? null,
    isElectionActive: setting?.isElectionActive ?? false,
    candidateIds: setting?.candidateIds ?? [],
    contractAddress: setting?.contractAddress ?? null,
    schedule: {
      from: setting?.scheduleFrom ?? null,
      to: setting?.scheduleTo ?? null
    }
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const idFromQuery = req.nextUrl.searchParams.get('id');
  const id = String(body?.id || idFromQuery || 'singleton');
  const name = typeof body?.name === 'string' ? body.name : undefined;
  const contractAddress =
    typeof body?.contractAddress === 'string'
      ? body.contractAddress
      : undefined;
  const candidateIds = Array.isArray(body?.candidateIds)
    ? body.candidateIds
        .map((v: any) => Number(v))
        .filter((n: number) => Number.isFinite(n))
    : undefined;

  const isElectionActive = Boolean(body?.isElectionActive);
  const from = body?.schedule?.from ? new Date(body.schedule.from) : null;
  const to = body?.schedule?.to ? new Date(body.schedule.to) : null;

  const [setting] = await prisma.$transaction([
    prisma.electionSetting.upsert({
      where: { id },
      create: {
        id,
        name: name ?? 'Election',
        isElectionActive,
        scheduleFrom: from,
        scheduleTo: to,
        candidateIds: candidateIds ?? [],
        contractAddress:
          contractAddress ?? process.env.NEXT_PUBLIC_CONTRACT_ADDRESS
      },
      update: {
        ...(name ? { name } : {}),
        ...(candidateIds ? { candidateIds } : {}),
        ...(contractAddress ? { contractAddress } : {}),
        isElectionActive,
        scheduleFrom: from,
        scheduleTo: to
      }
    }),
    ...(isElectionActive
      ? [
          prisma.electionSetting.updateMany({
            where: { id: { not: id } },
            data: { isElectionActive: false }
          })
        ]
      : [])
  ]);

  return NextResponse.json({
    id: setting.id,
    name: setting.name,
    isElectionActive: setting.isElectionActive,
    candidateIds: setting.candidateIds,
    contractAddress: setting.contractAddress,
    schedule: {
      from: setting.scheduleFrom,
      to: setting.scheduleTo
    }
  });
}
