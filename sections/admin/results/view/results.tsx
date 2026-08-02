'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Trophy, Download, Users, BarChart3, Loader2 } from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis
} from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { getVotesForCandidate } from '@/utils/getContract';
import { toast } from '@/components/ui/use-toast';
import { Breadcrumbs } from '@/components/breadcrumbs';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Extend jsPDF with autoTable for TypeScript
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

type Candidate = {
  id: number;
  name: string;
  party: string;
  image: string;
  bio: string;
  votes: number;
};

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function ElectionResultsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [totalRegisteredVoters, setTotalRegisteredVoters] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  const breadcrumbItems = [
    { title: 'Dashboard', link: '/admin' },
    { title: 'Election Results', link: '/admin/results' }
  ];

  const totalVotes = candidates.reduce((sum, c) => sum + c.votes, 0);
  const sortedCandidates = [...candidates].sort((a, b) => b.votes - a.votes);
  const percentageVoted =
    totalRegisteredVoters > 0
      ? ((totalVotes / totalRegisteredVoters) * 100).toFixed(1)
      : '0.0';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch Election Settings to get active candidates
      const settingsRes = await fetch('/api/election/settings');
      let candidateIds: number[] = [];
      if (settingsRes.ok) {
        const settings = await settingsRes.json();
        if (Array.isArray(settings?.candidateIds)) {
          candidateIds = settings.candidateIds
            .map((v: any) => Number(v))
            .filter((n: number) => Number.isFinite(n));
        }
      }

      // 2. Fetch All Candidates
      const res = await fetch('/api/candidates');
      const allCandidates = await res.json();
      const filtered =
        candidateIds.length > 0
          ? (allCandidates ?? []).filter((c: Candidate) =>
              candidateIds.includes(c.id)
            )
          : allCandidates ?? [];

      // 3. Fetch Votes from Blockchain
      const candidatesWithVotes = await Promise.all(
        filtered.map(async (candidate: Candidate) => {
          try {
            const votes = await getVotesForCandidate(candidate.id);
            return { ...candidate, votes };
          } catch (error) {
            console.error(
              `Error fetching votes for candidate ${candidate.id}`,
              error
            );
            return { ...candidate, votes: 0 };
          }
        })
      );

      // 4. Fetch Total Voters
      const votersRes = await fetch('/api/dashboard/voters');
      if (votersRes.ok) {
        const votersData = await votersRes.json();
        if (votersData.count) {
          setTotalRegisteredVoters(votersData.count);
        }
      }

      setCandidates(candidatesWithVotes);
    } catch (error) {
      console.error('Error fetching data', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch election results.',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF();
      const date = new Date().toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      // Header
      doc.setFontSize(22);
      doc.setTextColor(59, 130, 246); // Primary color
      doc.text('CHAINVOTE - LAPORAN HASIL PEMILIHAN', 105, 20, {
        align: 'center'
      });

      doc.setFontSize(12);
      doc.setTextColor(100, 116, 139); // Muted foreground
      doc.text(`Dicetak pada: ${date}`, 105, 30, { align: 'center' });

      // Summary Section
      doc.setFontSize(16);
      doc.setTextColor(0, 0, 0);
      doc.text('Ringkasan Statistik', 14, 45);

      doc.autoTable({
        startY: 50,
        head: [['Deskripsi', 'Nilai']],
        body: [
          ['Total Pemilih Terdaftar', totalRegisteredVoters.toLocaleString()],
          ['Total Suara Masuk', totalVotes.toLocaleString()],
          ['Partisipasi Pemilih', `${percentageVoted}%`],
          [
            'Pemilih Tidak Menggunakan Hak Suara',
            (totalRegisteredVoters - totalVotes).toLocaleString()
          ]
        ],
        theme: 'striped',
        headStyles: { fillStyle: [59, 130, 246] }
      });

      // Results Table
      doc.text(
        'Detail Hasil Perolehan Suara',
        14,
        (doc as any).lastAutoTable.finalY + 15
      );

      const tableData = sortedCandidates.map((c, index) => [
        index + 1,
        c.name,
        c.party,
        c.votes.toLocaleString(),
        totalVotes > 0
          ? `${((c.votes / totalVotes) * 100).toFixed(1)}%`
          : '0.0%'
      ]);

      doc.autoTable({
        startY: (doc as any).lastAutoTable.finalY + 20,
        head: [
          ['No', 'Nama Kandidat', 'Partai/Bidang', 'Jumlah Suara', 'Persentase']
        ],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [59, 130, 246] },
        columnStyles: {
          0: { cellWidth: 15 },
          3: { halign: 'right' },
          4: { halign: 'right' }
        }
      });

      // Footer
      const finalY = (doc as any).lastAutoTable.finalY;
      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text(
        'Dokumen ini dihasilkan secara otomatis oleh sistem E-Voting berbasis Blockchain.',
        105,
        finalY + 20,
        { align: 'center' }
      );

      doc.save(`Hasil_Pemilihan_${new Date().getTime()}.pdf`);

      toast({
        title: 'Berhasil',
        description: 'Laporan PDF telah berhasil diunduh.'
      });
    } catch (error) {
      console.error('PDF Export error:', error);
      toast({
        title: 'Gagal Export',
        description: 'Terjadi kesalahan saat membuat laporan PDF.',
        variant: 'destructive'
      });
    } finally {
      setIsExporting(false);
    }
  };

  const chartData = sortedCandidates.map((c, i) => ({
    name: c.name,
    votes: c.votes,
    percentage:
      totalVotes > 0
        ? parseFloat(((c.votes / totalVotes) * 100).toFixed(1))
        : 0,
    fill: COLORS[i % COLORS.length]
  }));

  const top3 = sortedCandidates.slice(0, 3);
  // Reorder for podium: [2nd, 1st, 3rd]
  const podiumOrder = [];
  if (top3.length >= 2) podiumOrder[0] = top3[1]; // 2nd
  if (top3.length >= 1) podiumOrder[1] = top3[0]; // 1st
  if (top3.length >= 3) podiumOrder[2] = top3[2]; // 3rd

  return (
    <PageContainer scrollable={true}>
      <div className="space-y-6">
        <Breadcrumbs items={breadcrumbItems} />

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-3xl font-extrabold text-transparent drop-shadow-sm">
              Election Results (Admin)
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isLoading
                ? 'Loading results...'
                : `Total ${totalVotes.toLocaleString()} votes cast from ${totalRegisteredVoters.toLocaleString()} eligible voters`}
            </p>
          </div>
          <Button
            onClick={handleExportPDF}
            disabled={isLoading || isExporting || candidates.length === 0}
            className="gap-2 bg-primary/20 text-primary hover:bg-primary/30"
            variant="outline"
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Export PDF Report
          </Button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-8">
            <div className="flex justify-center gap-4">
              {[1, 2, 3].map((i) => (
                <Skeleton
                  key={i}
                  className="h-64 w-full max-w-[300px] rounded-xl bg-background/40 opacity-20 backdrop-blur-xl"
                />
              ))}
            </div>
            <Skeleton className="h-80 rounded-xl bg-background/40 opacity-20 backdrop-blur-xl" />
          </div>
        )}

        {/* Content */}
        {!isLoading && candidates.length > 0 && (
          <div className="space-y-8 duration-500 animate-in fade-in">
            {/* Podium Section */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Trophy className="h-6 w-6 text-yellow-500" />
                <h2 className="text-2xl font-bold">Top Candidates</h2>
              </div>
              <div className="flex flex-col items-center justify-center gap-6 md:flex-row md:items-end">
                {/* 2nd Place */}
                {podiumOrder[0] && (
                  <Card className="group w-full max-w-[320px] border-t-4 border-t-slate-300 bg-background/40 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2">
                    <CardHeader className="pb-2 text-center">
                      <span className="mb-1 text-3xl">🥈</span>
                      <CardTitle className="text-lg text-slate-300">
                        2nd Place
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-center">
                      <div className="relative mx-auto h-24 w-24 overflow-hidden rounded-2xl border-4 border-slate-300">
                        <Image
                          src={podiumOrder[0].image}
                          alt={podiumOrder[0].name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <h3 className="font-bold">{podiumOrder[0].name}</h3>
                      <div>
                        <p className="text-2xl font-bold text-slate-300">
                          {totalVotes > 0
                            ? (
                                (podiumOrder[0].votes / totalVotes) *
                                100
                              ).toFixed(1)
                            : '0.0'}
                          %
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {podiumOrder[0].votes.toLocaleString()} votes
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* 1st Place */}
                {podiumOrder[1] && (
                  <Card className="group relative z-10 w-full max-w-[320px] border-t-4 border-t-yellow-400 bg-background/40 shadow-[0_0_15px_rgba(250,204,21,0.1)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 md:scale-110">
                    <CardHeader className="pb-2 text-center">
                      <span className="mb-1 text-4xl">🥇</span>
                      <CardTitle className="text-xl text-yellow-400">
                        Winner
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-center">
                      <div className="relative mx-auto h-28 w-28 overflow-hidden rounded-2xl border-4 border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]">
                        <Image
                          src={podiumOrder[1].image}
                          alt={podiumOrder[1].name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <h3 className="text-lg font-bold">
                        {podiumOrder[1].name}
                      </h3>
                      <div>
                        <p className="text-3xl font-bold text-yellow-400">
                          {totalVotes > 0
                            ? (
                                (podiumOrder[1].votes / totalVotes) *
                                100
                              ).toFixed(1)
                            : '0.0'}
                          %
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {podiumOrder[1].votes.toLocaleString()} votes
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* 3rd Place */}
                {podiumOrder[2] && (
                  <Card className="group w-full max-w-[320px] border-t-4 border-t-amber-500 bg-background/40 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2">
                    <CardHeader className="pb-2 text-center">
                      <span className="mb-1 text-3xl">🥉</span>
                      <CardTitle className="text-lg text-amber-500">
                        3rd Place
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-center">
                      <div className="relative mx-auto h-24 w-24 overflow-hidden rounded-2xl border-4 border-amber-500">
                        <Image
                          src={podiumOrder[2].image}
                          alt={podiumOrder[2].name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <h3 className="font-bold">{podiumOrder[2].name}</h3>
                      <div>
                        <p className="text-2xl font-bold text-amber-500">
                          {totalVotes > 0
                            ? (
                                (podiumOrder[2].votes / totalVotes) *
                                100
                              ).toFixed(1)
                            : '0.0'}
                          %
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {podiumOrder[2].votes.toLocaleString()} votes
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </section>

            {/* Charts Section */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="border-border/20 bg-background/40 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    Vote Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData} layout="vertical">
                      <XAxis type="number" hide />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={100}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip />
                      <Bar dataKey="votes" radius={[0, 4, 4, 0]} barSize={30}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-border/20 bg-background/40 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Users className="h-5 w-5 text-purple-400" />
                    Vote Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={chartData}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="votes"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Stats Footer */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Card className="border-border/20 bg-background/40 p-6 backdrop-blur-xl">
                <p className="text-sm text-muted-foreground">Total Suara</p>
                <p className="text-3xl font-bold text-primary">
                  {totalVotes.toLocaleString()}
                </p>
              </Card>
              <Card className="border-border/20 bg-background/40 p-6 backdrop-blur-xl">
                <p className="text-sm text-muted-foreground">Partisipasi</p>
                <p className="text-3xl font-bold text-yellow-400">
                  {percentageVoted}%
                </p>
              </Card>
              <Card className="border-border/20 bg-background/40 p-6 backdrop-blur-xl">
                <p className="text-sm text-muted-foreground">Golput</p>
                <p className="text-3xl font-bold text-slate-400">
                  {(totalRegisteredVoters - totalVotes).toLocaleString()}
                </p>
              </Card>
            </div>
          </div>
        )}

        {!isLoading && candidates.length === 0 && (
          <Card className="flex h-[400px] flex-col items-center justify-center border-dashed bg-background/20 backdrop-blur-sm">
            <BarChart3 className="mb-4 h-16 w-16 text-muted-foreground/30" />
            <h3 className="text-xl font-bold">No Election Results Available</h3>
            <p className="text-muted-foreground">
              Please setup candidates and start an election first.
            </p>
          </Card>
        )}
      </div>
    </PageContainer>
  );
}
