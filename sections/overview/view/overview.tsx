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
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import Link from 'next/link';
import {
  BarChart,
  HelpCircle,
  Users,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Vote,
  User,
  Wallet,
  LogIn
} from 'lucide-react';
import ElectionCountdown from '../election-countdown';

export default function OverViewPage() {
  const [schedule, setSchedule] = useState<{ from: Date; to: Date } | null>(
    null
  );

  // States for user status and turnout
  const [hasVoted, setHasVoted] = useState(false);
  const [voterStatus, setVoterStatus] = useState<string>('Unverified');
  const [totalVoters, setTotalVoters] = useState(0);
  const [votedCount, setVotedCount] = useState(0);

  const turnoutPercentage =
    totalVoters > 0 ? Math.round((votedCount / totalVoters) * 100) : 0;

  const announcement = '';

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
        console.error('Failed to fetch election settings:', error);
      }
    };

    const fetchUserStatus = async () => {
      try {
        const res = await fetch('/api/user/status');
        if (res.ok) {
          const data = await res.json();
          setHasVoted(data.hasVoted);
          setVoterStatus(data.status);
        }
      } catch (error) {
        console.error('Failed to fetch user status:', error);
      }
    };

    const fetchTurnout = async () => {
      try {
        const res = await fetch('/api/dashboard/turnout');
        if (res.ok) {
          const data = await res.json();
          setTotalVoters(data.totalVoters || 0);
          setVotedCount(data.votedCount || 0);
        }
      } catch (error) {
        console.error('Failed to fetch turnout:', error);
      }
    };

    fetchElection();
    fetchUserStatus();
    fetchTurnout();
  }, []);

  const adminNumber = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP;
  const message = encodeURIComponent(
    `Hi Admin, I need help regarding the voting process.`
  );
  const whatsappLink = `https://wa.me/${adminNumber}?text=${message}`;

  return (
    <PageContainer scrollable={true}>
      <main className="flex-1 overflow-auto p-4 pt-2 md:p-8 md:pt-4">
        <div className="mx-auto max-w-5xl space-y-6">
          <Card className="group relative overflow-hidden border-border/20 bg-background/40 shadow-lg backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:shadow-primary/20">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-blue-500/5 opacity-50 transition-opacity duration-500 group-hover:opacity-100" />
            <CardHeader className="relative z-10 py-10">
              <CardTitle className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text pb-2 text-center text-4xl font-extrabold text-transparent drop-shadow-sm md:text-4xl">
                Selamat Datang di E-Voting BEM UPB
              </CardTitle>
              <CardDescription className="mt-2 text-center text-lg md:text-xl">
                Ayo berpartisipasi dalam pemungutan suara di era Teknologi
                Modern!
              </CardDescription>
            </CardHeader>
          </Card>

          {announcement && (
            <Alert className="border-blue-500/50 bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <AlertCircle className="h-5 w-5" />
              <AlertTitle className="font-semibold">
                Informasi Penting
              </AlertTitle>
              <AlertDescription>{announcement}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-6">
              <ElectionCountdown
                schedule={schedule}
                title="Sisa Waktu Pemilihan"
                description="Pemilihan Presiden dan Wakil Presiden BEM UPB Periode 2024/2025 sedang berlangsung!"
                linkText="Lihat Kandidat"
                linkUrl="/dashboard/candidates"
              />
            </div>

            <Card className="border-border/20 bg-background/40 shadow-sm backdrop-blur-xl">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center text-xl">
                  <User className="mr-2 h-5 w-5 text-primary" />
                  Status & Partisipasi
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between rounded-lg border border-border/50 bg-background/50 p-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Status Anda
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge
                        variant={
                          voterStatus === 'Verified' ? 'default' : 'secondary'
                        }
                        className="border-green-500 bg-green-500/10 text-sm text-green-500"
                      >
                        {voterStatus}
                      </Badge>
                      {hasVoted ? (
                        <Badge
                          variant="outline"
                          className="border-green-500 bg-green-500/10 text-green-500"
                        >
                          Sudah Memilih
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="border-yellow-500 bg-yellow-500/10 text-yellow-500"
                        >
                          Belum Memilih
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-muted-foreground">
                      Tingkat Partisipasi
                    </span>
                    <span className="font-bold">{turnoutPercentage}%</span>
                  </div>
                  <Progress value={turnoutPercentage} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {votedCount.toLocaleString()} dari{' '}
                    {totalVoters.toLocaleString()} pemilih telah memberikan
                    suara.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {hasVoted && (
            <Card className="overflow-hidden border-border/20 bg-green-500/5 shadow-sm backdrop-blur-xl">
              <div className="flex flex-col items-center justify-center space-y-4 p-10 text-center">
                <div className="rounded-full bg-green-500/20 p-4">
                  <CheckCircle2 className="h-12 w-12 text-green-500" />
                </div>
                <h3 className="text-2xl font-bold tracking-tight">
                  Terima Kasih Telah Berpartisipasi!
                </h3>
                <p className="max-w-md text-muted-foreground">
                  Suara Anda telah berhasil masuk dan dienkripsi ke dalam
                  sistem. Anda dapat melihat hasil akhir setelah periode
                  pemilihan ditutup.
                </p>
                <Button asChild className="mt-4" variant="outline">
                  <Link href="/dashboard/results">Lihat Live Progress</Link>
                </Button>
              </div>
            </Card>
          )}

          <Card className="overflow-hidden border-border/20 bg-background/40 shadow-sm backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-xl">Panduan Memilih</CardTitle>
              <CardDescription>
                Ikuti langkah-langkah berikut untuk memberikan suara Anda!
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-4">
                <div className="relative flex flex-col items-center text-center">
                  <div className="z-10 mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
                    <LogIn className="h-6 w-6" />
                  </div>
                  <h4 className="mb-2 font-semibold">1. Login</h4>
                  <p className="text-sm text-muted-foreground">
                    Pastikan Anda sudah login ke akun pemilih Anda.
                  </p>
                  <div className="absolute left-[60%] top-6 -z-10 hidden w-full border-t-2 border-dashed border-border md:block" />
                </div>
                <div className="relative flex flex-col items-center text-center">
                  <div className="z-10 mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground shadow-sm">
                    <Wallet className="h-6 w-6" />
                  </div>
                  <h4 className="mb-2 font-semibold">2. Connect</h4>
                  <p className="text-sm text-muted-foreground">
                    Hubungkan wallet dari menu profil (opsional jika
                    dibutuhkan).
                  </p>
                  <div className="absolute left-[60%] top-6 -z-10 hidden w-full border-t-2 border-dashed border-border md:block" />
                </div>
                <div className="relative flex flex-col items-center text-center">
                  <div className="z-10 mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground shadow-sm">
                    <Vote className="h-6 w-6" />
                  </div>
                  <h4 className="mb-2 font-semibold">3. Vote</h4>
                  <p className="text-sm text-muted-foreground">
                    Pilih kandidat pada menu vote.
                  </p>
                  <div className="absolute left-[60%] top-6 -z-10 hidden w-full border-t-2 border-dashed border-border md:block" />
                </div>
                <div className="relative flex flex-col items-center text-center">
                  <div className="z-10 mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground shadow-sm">
                    <BarChart className="h-6 w-6" />
                  </div>
                  <h4 className="mb-2 font-semibold">4. Pantau</h4>
                  <p className="text-sm text-muted-foreground">
                    Lihat progress dan hasil setelah ditutup.
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-center border-t border-border/10 pb-6 pt-6">
              <Button asChild variant="default" className="w-full md:w-auto">
                <Link href="/dashboard/voter-guide">
                  Lihat Halaman Panduan Lengkap
                </Link>
              </Button>
            </CardFooter>
          </Card>

          <div className="grid gap-6 md:grid-cols-3">
            <Link
              href="/dashboard/candidates"
              className="group flex flex-col overflow-hidden rounded-xl border border-border/20 bg-background/40 p-6 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_0_20px_hsla(var(--primary),0.2)]"
            >
              <div className="relative z-10 flex h-full flex-col justify-between space-y-4">
                <div>
                  <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3 text-primary ring-1 ring-primary/20">
                    <Users className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold">Kandidat</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Pelajari visi & misi para kandidat yang maju dalam pemilihan
                    ini.
                  </p>
                </div>
                <div className="flex items-center text-sm font-semibold text-primary">
                  Lihat Detail
                  <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
              <Users className="absolute -bottom-4 -right-4 h-32 w-32 text-primary opacity-5 transition-transform duration-500 group-hover:scale-110 group-hover:opacity-10" />
            </Link>

            <Link
              href="/dashboard/results"
              className="group flex flex-col overflow-hidden rounded-xl border border-border/20 bg-background/40 p-6 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-[0_0_20px_rgba(59,130,246,0.2)]"
            >
              <div className="relative z-10 flex h-full flex-col justify-between space-y-4">
                <div>
                  <div className="mb-4 inline-flex rounded-lg bg-blue-500/10 p-3 text-blue-500 ring-1 ring-blue-500/20">
                    <BarChart className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold">Live Progress</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Cek progress terbaru voting dan hasil akhir secara
                    transparan.
                  </p>
                </div>
                <div className="flex items-center text-sm font-semibold text-blue-500">
                  Lihat Hasil
                  <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
              <BarChart className="absolute -bottom-4 -right-4 h-32 w-32 text-blue-500 opacity-5 transition-transform duration-500 group-hover:scale-110 group-hover:opacity-10" />
            </Link>

            <Link
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col overflow-hidden rounded-xl border border-border/20 bg-background/40 p-6 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-amber-500/50 hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]"
            >
              <div className="relative z-10 flex h-full flex-col justify-between space-y-4">
                <div>
                  <div className="mb-4 inline-flex rounded-lg bg-amber-500/10 p-3 text-amber-500 ring-1 ring-amber-500/20">
                    <HelpCircle className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold">Bantuan</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Mengalami kendala teknis? Hubungi panitia KPU untuk bantuan.
                  </p>
                </div>
                <div className="flex items-center text-sm font-semibold text-amber-500">
                  Hubungi Admin
                  <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
              <HelpCircle className="absolute -bottom-4 -right-4 h-32 w-32 text-amber-500 opacity-5 transition-transform duration-500 group-hover:scale-110 group-hover:opacity-10" />
            </Link>
          </div>
        </div>
      </main>
    </PageContainer>
  );
}
