'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import PageContainer from '@/components/layout/page-container';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Trophy, Download, Users, BarChart3 } from 'lucide-react';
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
import Image from 'next/image';
import { getVotesForCandidate } from '@/utils/getContract';
import { toast } from '@/components/ui/use-toast';

type Candidate = {
  id: number;
  name: string;
  party: string;
  image: string;
  bio: string;
  votes: number;
};

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function ResultsViewPage() {
  const [status, setStatus] = useState<
    'before' | 'during' | 'after' | 'loading'
  >('loading');
  const [schedule, setSchedule] = useState<{ from: Date; to: Date } | null>(
    null
  );
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalRegisteredVoters, setTotalRegisteredVoters] = useState(1000);

  const totalVotes = candidates.reduce((sum, c) => sum + c.votes, 0);
  const sortedCandidates = [...candidates].sort((a, b) => b.votes - a.votes);
  const percentageVoted =
    totalRegisteredVoters > 0
      ? ((totalVotes / totalRegisteredVoters) * 100).toFixed(1)
      : '0.0';

  const determineStatus = (from: Date, to: Date) => {
    const now = new Date();
    if (now < from) return 'before';
    if (now > to) return 'after';
    return 'during';
  };

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setIsLoading(true);
      try {
        const settingsRes = await fetch('/api/election/settings');
        let candidateIds: number[] = [];

        if (settingsRes.ok) {
          const data = await settingsRes.json();
          if (data?.schedule?.from && data?.schedule?.to) {
            const from = new Date(data.schedule.from);
            const to = new Date(data.schedule.to);
            if (!cancelled) {
              setSchedule({ from, to });
              setStatus(determineStatus(from, to));
            }
          } else if (!cancelled) {
            setStatus('before');
          }

          if (Array.isArray(data?.candidateIds)) {
            candidateIds = data.candidateIds
              .map((v: any) => Number(v))
              .filter((n: number) => Number.isFinite(n));
          }
        } else if (!cancelled) {
          setStatus('before');
        }

        const res = await fetch('/api/candidates');
        const allCandidates = await res.json();
        const filteredCandidates =
          candidateIds.length > 0
            ? (allCandidates ?? []).filter((c: Candidate) =>
                candidateIds.includes(c.id)
              )
            : allCandidates ?? [];

        const candidatesWithVotes = await Promise.all(
          filteredCandidates.map(async (candidate: Candidate) => {
            try {
              const votes = await getVotesForCandidate(candidate.id);
              return { ...candidate, votes };
            } catch {
              return { ...candidate, votes: 0 };
            }
          })
        );

        const votersRes = await fetch('/api/dashboard/voters');
        if (votersRes.ok) {
          const votersData = await votersRes.json();
          if (votersData.count) {
            setTotalRegisteredVoters(votersData.count);
          }
        }

        if (!cancelled) setCandidates(candidatesWithVotes);
      } catch (error) {
        if (cancelled) return;
        setStatus('before');
        toast({
          title: 'Gagal memuat data hasil pemilu',
          description:
            error instanceof Error
              ? error.message
              : 'Periksa koneksi atau konfigurasi server.',
          variant: 'destructive'
        });
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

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
  const podiumOrder = [top3[1], top3[0], top3[2]];

  return (
    <PageContainer scrollable={true}>
      <main className="flex-1 overflow-auto p-6 md:p-8">
        <div className="mx-auto max-w-7xl space-y-8">
          {/* Header */}
          <div className="space-y-4 text-center">
            <h1 className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-3xl font-bold text-transparent md:text-4xl">
              Election Results
            </h1>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              Real-time results and vote distribution for the current active
              election. All data is synchronized with the blockchain for
              complete transparency.
            </p>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="space-y-8">
              <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-64 rounded-xl" />
                ))}
              </div>
              <Skeleton className="h-80 rounded-xl" />
              <Skeleton className="h-80 rounded-xl" />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 rounded-xl" />
                ))}
              </div>
            </div>
          )}

          {/* Content */}
          {!isLoading && (status === 'during' || status === 'after') && (
            <div className="space-y-8 duration-500 animate-in fade-in">
              {/* Podium Section */}
              {top3.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-6 w-6 text-yellow-500" />
                    <h2 className="text-2xl font-bold">Top Candidates</h2>
                  </div>
                  <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-3">
                    {/* 2nd Place */}
                    {podiumOrder[0] && (
                      <Card className="border-t-4 border-t-gray-400 transition-shadow duration-300 hover:shadow-lg">
                        <CardHeader className="pb-2 text-center">
                          <span className="mb-2 text-4xl">🥈</span>
                          <CardTitle className="text-lg">2nd Place</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-center">
                          <div className="relative mx-auto h-24 w-24">
                            <Image
                              src={podiumOrder[0].image}
                              alt={podiumOrder[0].name}
                              fill
                              className="rounded-full border-4 border-gray-400 object-cover"
                            />
                          </div>
                          <h3 className="text-lg font-bold">
                            {podiumOrder[0].name}
                          </h3>
                          <div className="space-y-1">
                            <p className="text-2xl font-bold text-gray-600">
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
                      <Card className="relative z-10 border-t-4 border-t-yellow-500 transition-all duration-300 hover:shadow-2xl md:scale-105">
                        <CardHeader className="pb-2 text-center">
                          <span className="mb-2 text-5xl">🥇</span>
                          <CardTitle className="text-xl text-yellow-600">
                            1st Place (Winner)
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-center">
                          <div className="relative mx-auto h-32 w-32">
                            <Image
                              src={podiumOrder[1].image}
                              alt={podiumOrder[1].name}
                              fill
                              className="rounded-full border-4 border-yellow-500 object-cover shadow-lg"
                            />
                          </div>
                          <h3 className="text-xl font-bold">
                            {podiumOrder[1].name}
                          </h3>
                          <div className="space-y-1">
                            <p className="text-3xl font-bold text-yellow-600">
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
                      <Card className="border-t-4 border-t-amber-600 transition-shadow duration-300 hover:shadow-lg">
                        <CardHeader className="pb-2 text-center">
                          <span className="mb-2 text-4xl">🥉</span>
                          <CardTitle className="text-lg">3rd Place</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-center">
                          <div className="relative mx-auto h-24 w-24">
                            <Image
                              src={podiumOrder[2].image}
                              alt={podiumOrder[2].name}
                              fill
                              className="rounded-full border-4 border-amber-600 object-cover"
                            />
                          </div>
                          <h3 className="text-lg font-bold">
                            {podiumOrder[2].name}
                          </h3>
                          <div className="space-y-1">
                            <p className="text-2xl font-bold text-amber-600">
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
              )}

              {/* Vote Breakdown - Horizontal Bar Chart */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-6 w-6 text-blue-500" />
                    <h2 className="text-2xl font-bold">Vote Breakdown</h2>
                  </div>
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Export
                  </Button>
                </div>
                <Card className="p-6">
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart
                      data={chartData}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <XAxis type="number" hide />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={150}
                        tick={{ fontSize: 14 }}
                      />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <Card className="border-0 p-3 shadow-lg">
                                <p className="font-bold">
                                  {payload[0].payload.name}
                                </p>
                                <p className="text-sm">
                                  {payload[0].value} votes
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {payload[0].payload.percentage}%
                                </p>
                              </Card>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar
                        dataKey="votes"
                        radius={[0, 8, 8, 0]}
                        barSize={40}
                        animationDuration={1000}
                        label={{
                          position: 'right',
                          formatter: (value: number, entry: any) => {
                            return entry?.percentage !== undefined
                              ? `${entry.percentage}%`
                              : '';
                          }
                        }}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Card>
              </section>

              {/* Distribution Pie Chart */}
              <section className="space-y-4">
                <h2 className="flex items-center gap-2 text-2xl font-bold">
                  <Users className="h-6 w-6 text-purple-500" />
                  Distribution of Votes
                </h2>
                <Card className="p-6">
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={140}
                        paddingAngle={5}
                        dataKey="votes"
                        animationDuration={1000}
                      >
                        {chartData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.fill}
                            className="cursor-pointer transition-opacity hover:opacity-90"
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend
                        verticalAlign="bottom"
                        height={36}
                        iconType="circle"
                        iconSize={10}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </Card>
              </section>

              {/* Footer Statistics */}
              <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="p-6">
                    <p className="mb-1 text-sm text-muted-foreground">
                      Total Votes Cast
                    </p>
                    <p className="text-4xl font-bold text-blue-600">
                      {totalVotes.toLocaleString()}
                    </p>
                  </CardContent>
                </Card>
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="p-6">
                    <p className="mb-1 text-sm text-muted-foreground">
                      Eligible Voters Not Yet Voted
                    </p>
                    <p className="text-4xl font-bold text-gray-500">
                      {(totalRegisteredVoters - totalVotes).toLocaleString()}
                    </p>
                  </CardContent>
                </Card>
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="p-6">
                    <p className="mb-1 text-sm text-muted-foreground">
                      Voter Turnout
                    </p>
                    <p className="text-4xl font-bold text-green-600">
                      {percentageVoted}%
                    </p>
                  </CardContent>
                </Card>
              </section>
            </div>
          )}

          {/* Before Election State */}
          {status === 'before' && !isLoading && (
            <Card className="mx-auto max-w-2xl p-8 text-center">
              <CardHeader>
                <CardTitle className="text-2xl">
                  Election Results Coming Soon
                </CardTitle>
                <CardDescription>
                  The election has not started yet. Results will be available
                  once voting begins.
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </div>
      </main>
    </PageContainer>
  );
}
