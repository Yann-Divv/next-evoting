'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import PageContainer from '@/components/layout/page-container';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  BarChart,
  HelpCircle,
  Home,
  Settings,
  Users,
  Vote,
  Info
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip
} from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';
import { Progress } from '@/components/ui/progress';
import { PieGraph } from '../pie-graph';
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

export default function ResultsViewPage() {
  // schedule
  const [status, setStatus] = useState<
    'before' | 'during' | 'after' | 'loading'
  >('loading');
  const [schedule, setSchedule] = useState<{ from: Date; to: Date } | null>(
    null
  );

  // fetch result from blockchain
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // const [hasVoted, setHasVoted] = useState(false);

  const totalVotes = candidates.reduce((sum, c) => sum + c.votes, 0);

  // determine status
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

  return (
    <PageContainer scrollable={true}>
      <main className="flex-1 overflow-auto p-8">
        <div className="mx-auto max-w-6xl">
          {/* Saat loading */}
          {status === 'loading' && (
            <div className="mx-auto max-w-6xl space-y-8">
              {/* Skeleton Header */}
              <Card>
                <CardHeader>
                  <Skeleton className="mx-auto mb-2 h-8 w-1/2" />
                  <Skeleton className="mx-auto h-4 w-3/4" />
                </CardHeader>
              </Card>
              {/* Skeleton Card Content*/}
              <Card>
                <CardHeader>
                  <Skeleton className="mb-2 h-6 w-48" /> {/* Title skeleton */}
                  <Skeleton className="mb-2 h-6 w-96" />
                </CardHeader>
              </Card>
            </div>
          )}

          {/* Election belum dimulai */}
          {status === 'before' && schedule && (
            <div className="space-y-4">
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle className="text-center text-2xl font-bold">
                    Election Results
                  </CardTitle>
                  <CardDescription className="text-center">
                    Current standings for the 2025 General Election of Himatif
                  </CardDescription>
                </CardHeader>
              </Card>
              <Card className="bg-yellow-100 dark:bg-yellow-900">
                <CardHeader>
                  <CardTitle className="flex items-center font-bold text-yellow-800 dark:text-yellow-200">
                    <Info className="mr-2" />
                    The Election has not started yet!
                  </CardTitle>
                  <CardDescription className="dark:text-yellow-100">
                    Election will go live on{' '}
                    <span className="font-semibold">
                      {schedule.from.toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                        timeZone: 'Asia/Jakarta'
                      })}
                    </span>
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          )}

          {/* Jika sedang berlangsung atau sudah selesai */}
          {(status === 'during' || status === 'after') && (
            <>
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle className="text-center text-2xl font-bold">
                    Election Results
                  </CardTitle>
                  <CardDescription className="text-center">
                    Current standings for the 2025 General Election of Himatif
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Hanya tampil jika masih berlangsung */}
              {status === 'during' && (
                <Card className="mb-8">
                  <CardHeader>
                    <CardTitle className="text-xl font-semibold">
                      Election Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>
                      This page shows the current results of the 2025 General
                      Election of Himatif. The results are updated in real-time
                      as votes are counted. Please note that these results are
                      not final until all votes have been tallied and the
                      election has been officially certified.
                    </p>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-semibold">
                    Results Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Image</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead className="hidden md:table-cell">
                          Party
                        </TableHead>
                        <TableHead>Votes</TableHead>
                        <TableHead className="hidden md:table-cell">
                          Percentage
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        Array.from({ length: 5 }).map((_, index) => (
                          <TableRow key={index}>
                            <TableCell>
                              <Skeleton className="h-[50px] w-[50px] rounded-full" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-24" />
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              <Skeleton className="h-4 w-20" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-12" />
                            </TableCell>
                            <TableCell className="hidden w-1/4 md:table-cell">
                              <Skeleton className="mb-1 h-3 w-full" />
                              <Skeleton className="h-3 w-10" />
                            </TableCell>
                          </TableRow>
                        ))
                      ) : candidates.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            className="py-4 text-center text-muted-foreground"
                          >
                            There is no results recorded yet.
                          </TableCell>
                        </TableRow>
                      ) : (
                        candidates.map((candidate) => {
                          const percentage =
                            totalVotes > 0
                              ? ((candidate.votes / totalVotes) * 100).toFixed(
                                  1
                                )
                              : '0.0';
                          return (
                            <TableRow key={candidate.id}>
                              <TableCell>
                                <Image
                                  src={candidate.image}
                                  alt={candidate.name}
                                  width={50}
                                  height={50}
                                  className="h-12 w-12 rounded-full object-cover"
                                />
                              </TableCell>
                              <TableCell>{candidate.name}</TableCell>
                              <TableCell className="hidden md:table-cell">
                                {candidate.party}
                              </TableCell>
                              <TableCell>
                                {candidate.votes.toLocaleString()}
                              </TableCell>
                              <TableCell className="hidden w-1/4 md:table-cell">
                                <div className="flex flex-col gap-1">
                                  <Progress value={parseFloat(percentage)} />
                                  <span className="text-sm text-muted-foreground">
                                    {percentage}%
                                  </span>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </PageContainer>
  );
}
