import { prisma } from '../lib/prisma';
import bcrypt from 'bcrypt';

async function seedAdmin() {
  const hashedPassword = await bcrypt.hash('adminevote', 10);

  await prisma.user.upsert({
    where: { email: 'admin@evoting.com' },
    update: {},
    create: {
      email: 'admin@evoting.com',
      name: 'Admin User',
      password: hashedPassword,
      role: 'admin',
      status: 'Verified',
      emailVerified: new Date()
    }
  });

  console.log('✅ Admin user seeded');
}

async function seedCandidates() {
  await prisma.candidate.createMany({
    data: [
      {
        name: 'Rindaman',
        party: 'Bidang Informatika dan Teknologi',
        image: 'https://avatar.iran.liara.run/public/5',
        bio: 'Rindaman adalah mahasiswa Informatika yang aktif dalam penelitian kecerdasan buatan dan pengembangan teknologi terbaru.'
      },
      {
        name: 'Amalia Nur Haliza',
        party: 'Bidang Ketuhanan',
        image: 'https://avatar.iran.liara.run/public/98',
        bio: 'Amalia Nur Haliza adalah mahasiswa Ketuhanan yang peduli pada kerohanian'
      },
      {
        name: 'Davy Jones',
        party: 'Bidang Teknologi',
        image: 'https://avatar.iran.liara.run/public/9',
        bio: 'Davy Jones adalah mahasiswa Teknologi yang aktif dalam pengembangan teknologi di lingkungan kampus'
      }
    ]
  });

  console.log('✅ Candidates seeded');
}

async function seedElectionSetting() {
  await prisma.electionSetting.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      name: 'Election 1',
      isElectionActive: false
    }
  });
}

async function main() {
  await seedAdmin();
  await seedCandidates();
  await seedElectionSetting();
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect().finally(() => process.exit(1));
  });
