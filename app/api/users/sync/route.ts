import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcrypt';

// URL dan KEY dari .env (bisa dipakai nanti jika API asli sudah siap)
// const SIM_API_URL = process.env.SIM_API_URL;
// const SIM_API_KEY = process.env.SIM_API_KEY;

export async function POST() {
  try {
    // Respon dari fetch(SIM_API_URL)
    const mockSimData = {
      success: true,
      message: 'Data mahasiswa aktif',
      data: [
        {
          id_mahasiswa: '1001',
          nama: 'Budi Santoso',
          email: 'budi_santoso@student.upb.ac.id'
        },
        {
          id_mahasiswa: '1002',
          nama: 'Siti Aminah',
          email: 'sitiaminah@student.upb.ac.id'
        },
        {
          id_mahasiswa: '1003',
          nama: 'Jokowi Dodo',
          email: 'widojokowi@student.upb.ac.id'
        },
        {
          id_mahasiswa: '1004',
          nama: 'Pragos El Purba',
          email: 'purbapragos@student.upb.ac.id'
        },
        {
          id_mahasiswa: '1005',
          nama: 'Alingga Putra',
          email: 'altragaming@student.upb.ac.id'
        }
      ]
    };

    // Asumsikan proses fetch berhasil
    const students = mockSimData.data;

    const defaultPassword = await bcrypt.hash('password123', 10);

    let syncedCount = 0;

    // Gunakan transaksi atau upsert satu per satu
    for (const student of students) {
      await prisma.user.upsert({
        where: { email: student.email },
        update: {
          name: student.nama // Update nama jika ada perubahan dari kampus
          // Kita tidak update password agar password yang sudah diganti user tidak tertimpa
        },
        create: {
          name: student.nama,
          email: student.email,
          password: defaultPassword,
          role: 'user',
          status: 'Not Verified' // User baru butuh diverifikasi
        }
      });
      syncedCount++;
    }

    return NextResponse.json({
      success: true,
      message: `${syncedCount} users successfully synced from SIM.`,
      syncedCount
    });
  } catch (error: any) {
    console.error('Sync error:', error);
    return NextResponse.json(
      { error: 'Failed to sync users', details: error.message },
      { status: 500 }
    );
  }
}
