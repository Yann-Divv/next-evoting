import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const setting = await prisma.electionSetting.findFirst()
  return NextResponse.json({
    isElectionActive: setting?.isElectionActive ?? false,
    schedule: {
      from: setting?.scheduleFrom ?? null,
      to: setting?.scheduleTo ?? null
    }
  })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const isElectionActive = Boolean(body?.isElectionActive)
  const from = body?.schedule?.from ? new Date(body.schedule.from) : null
  const to = body?.schedule?.to ? new Date(body.schedule.to) : null

  const id = 'singleton'

  const setting = await prisma.electionSetting.upsert({
    where: { id },
    create: {
      id,
      isElectionActive,
      scheduleFrom: from,
      scheduleTo: to
    },
    update: {
      isElectionActive,
      scheduleFrom: from,
      scheduleTo: to
    }
  })

  return NextResponse.json({
    isElectionActive: setting.isElectionActive,
    schedule: {
      from: setting.scheduleFrom,
      to: setting.scheduleTo
    }
  })
}
