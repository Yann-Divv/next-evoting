import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = params.id;
  if (!id) {
    return NextResponse.json({ error: 'ID tidak valid.' }, { status: 400 });
  }

  await prisma.electionSetting.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
