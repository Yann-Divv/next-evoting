'use client';
import { useEffect, useState } from 'react';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import Link from 'next/link';
import { BarChart, Calendar, HelpCircle, Info, Users } from 'lucide-react';
import ElectionCountdown from '../election-countdown';

export default function OverViewPage() {
  // election date countdown
  // const [electionEndDate, setElectionEndDate] = useState<Date | null>(null)
  const [schedule, setSchedule] = useState<{ from: Date; to: Date } | null>(
    null
  );

  useEffect(() => {
    const fetchElection = async () => {
      try {
        const res = await fetch('/api/election/settings');
        if (res.ok) {
          const data = await res.json();
          if (data?.schedule?.from && data?.schedule?.to) {
            setSchedule({
              from: new Date(data.schedule.from),
              to: new Date(data.schedule.to)
            });
          }
        }
      } catch (error) {
        toast({
          title: 'Gagal memuat jadwal pemilu',
          description:
            error instanceof Error
              ? error.message
              : 'Periksa koneksi atau konfigurasi server.',
          variant: 'destructive'
        });
      }
    };

    fetchElection();
  }, []);

  // Set number admin for customer service
  const adminNumber = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP;
  const message = encodeURIComponent(
    `Hi Admin, I need help regarding the voting process.`
  );
  const whatsappLink = `https://wa.me/${adminNumber}?text=${message}`;

  return (
    <PageContainer scrollable={true}>
      <main className="flex-1 overflow-auto p-8">
        <div className="mx-auto max-w-4xl">
          <Card className="group relative mb-8 overflow-hidden border-border/20 bg-background/40 shadow-lg backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:shadow-primary/20">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-blue-500/5 opacity-50 transition-opacity duration-500 group-hover:opacity-100" />
            <CardHeader className="relative z-10">
              <CardTitle className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text pb-2 text-center text-4xl font-extrabold text-transparent drop-shadow-sm">
                Selamat Datang di E-Voting BEM UPB
              </CardTitle>
              <CardDescription className="mt-2 text-center text-lg">
                Ayo berpartisipasi dalam pemungutan suara di era Teknologi
                Modern!
              </CardDescription>
            </CardHeader>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="group border-border/20 bg-background/40 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Info className="mr-2 text-primary transition-all group-hover:drop-shadow-[0_0_8px_hsla(var(--primary),0.8)]" />
                  Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  Tingkatkan partisipasi dalam berdemokrasi di pemungutan suara
                  pemilihan Presiden BEM Universitas Putra Bangsa! Dengan
                  platform ini, anda telah bergabung dalam Universitas Putra
                  Bangsa yang menuju demokrasi Modern, transparan dan aman
                </p>
              </CardContent>
            </Card>
            <ElectionCountdown
              schedule={schedule}
              title="Election Countdown"
              description="The Election is currently open! Make sure to read this guide before voting."
              linkText="View Voter Guide"
              linkUrl="/dashboard/voter-guide"
            />
          </div>

          <Card className="mt-6 border-border/20 bg-background/40 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-primary/20">
            <CardHeader>
              <CardTitle>Cara melakukan vote:</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-inside list-decimal space-y-2">
                <li>Pastikan sudah anda sudah Login</li>
                <li>Klik connect wallet di menu profil atas</li>
                <li>Klik menu vote di menu sidebar</li>
                <li>Pilih kandidat yang ingin anda vote</li>
                <li>
                  Anda dapat memantau progress dan hasil vote ketika waktu
                  pemungutan selesai
                </li>
              </ol>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full">
                <Link href="/dashboard/voter-guide">View Voter Guide</Link>
              </Button>
            </CardFooter>
          </Card>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <Card className="group flex flex-col justify-between border-border/20 bg-background/40 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="mr-2 text-primary transition-all group-hover:drop-shadow-[0_0_8px_hsla(var(--primary),0.8)]" />
                  Candidates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  Pelajari tentang para kandidat yang maju dalam pemilihan ini
                  dan platform mereka.
                </p>
              </CardContent>
              <CardFooter>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/dashboard/candidates">View Candidates</Link>
                </Button>
              </CardFooter>
            </Card>

            <Card className="group flex flex-col justify-between border-border/20 bg-background/40 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart className="mr-2 text-primary transition-all group-hover:drop-shadow-[0_0_8px_hsla(var(--primary),0.8)]" />
                  Live Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  Cek progress terbaru voting dan final results setelah waktu
                  pemungutan suara selesai.
                </p>
              </CardContent>
              <CardFooter>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/dashboard/results">View Results</Link>
                </Button>
              </CardFooter>
            </Card>

            <Card className="group flex flex-col justify-between border-border/20 bg-background/40 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <HelpCircle className="mr-2 text-primary transition-all group-hover:drop-shadow-[0_0_8px_hsla(var(--primary),0.8)]" />
                  Need Help?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  Jangan ragu untuk bertanya terkait masalah dan kendala teknis
                  yang anda alami dalam sistem voting ini!
                </p>
              </CardContent>
              <CardFooter>
                <Button asChild variant="outline" className="w-full">
                  <Link
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get Help
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </main>
    </PageContainer>
  );
}
