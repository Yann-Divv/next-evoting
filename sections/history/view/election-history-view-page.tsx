'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, Crown, Trophy, Vote, Search } from 'lucide-react';
import PageContainer from '@/components/layout/page-container';
import { ethers } from 'ethers';
import contractJson from '../../../contracts/Voting.json';

type Candidate = {
  id: number;
  name: string;
  party: string;
  image: string;
  bio: string;
  votes: number;
};

type ElectionResult = {
  id: string;
  year: number;
  title: string;
  contractAddress: string;
  candidates: Candidate[];
  winner: Candidate | null;
  totalVotes: number;
  turnout: number;
  isLoading: boolean;
};

const getPartyColor = (party: string) => {
  switch (party) {
    case 'Bidang Keilmuan dan Penelitian':
      return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900 dark:text-blue-200 dark:border-blue-700 hover:bg-blue-200 hover:text-blue-900 dark:hover:bg-blue-800 dark:hover:text-blue-300';
    case 'Bidang Kemahasiswaan':
      return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-200 dark:border-green-700 hover:bg-green-200 hover:text-green-900 dark:hover:bg-green-800 dark:hover:text-green-300';
    case 'Bidang Minat dan Bakat':
      return 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900 dark:text-purple-200 dark:border-purple-700 hover:bg-purple-200 hover:text-purple-900 dark:hover:bg-purple-800 dark:hover:text-purple-300';
    case 'Bidang Kaderisasi':
      return 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900 dark:text-orange-200 dark:border-orange-700 hover:bg-orange-200 hover:text-orange-900 dark:hover:bg-orange-800 dark:hover:text-orange-300';
    case 'Bidang Sosial dan Masyarakat':
      return 'bg-pink-100 text-pink-800 border-pink-200 dark:bg-pink-900 dark:text-pink-200 dark:border-pink-700 hover:bg-pink-200 hover:text-pink-900 dark:hover:bg-pink-800 dark:hover:text-pink-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600 hover:bg-gray-200 hover:text-gray-900 dark:hover:bg-gray-700 dark:hover:text-gray-300';
  }
};

const electionColorThemes = [
  {
    name: 'emerald',
    cardHeader: 'from-emerald-500/15 to-transparent',
    iconColor: 'text-emerald-500',
    hoverBorder: 'hover:border-emerald-500/30',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(16,185,129,0.12)]',
    winnerBorder: 'border-emerald-500/20 group-hover:border-emerald-500/50',
    winnerShadow: 'group-hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]',
    hoverTitle: 'group-hover:text-emerald-500',
    statHoverBg: 'group-hover:bg-emerald-500/5',
    progressBg: 'bg-emerald-500/10',
    progressFill: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]',
    crownColor: 'text-emerald-500/40 group-hover:text-emerald-500'
  },
  {
    name: 'amber',
    cardHeader: 'from-amber-500/15 to-transparent',
    iconColor: 'text-amber-500',
    hoverBorder: 'hover:border-amber-500/30',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.12)]',
    winnerBorder: 'border-amber-500/20 group-hover:border-amber-500/50',
    winnerShadow: 'group-hover:shadow-[0_0_20px_rgba(245,158,11,0.3)]',
    hoverTitle: 'group-hover:text-amber-500',
    statHoverBg: 'group-hover:bg-amber-500/5',
    progressBg: 'bg-amber-500/10',
    progressFill: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]',
    crownColor: 'text-amber-500/40 group-hover:text-amber-500'
  },
  {
    name: 'violet',
    cardHeader: 'from-violet-500/15 to-transparent',
    iconColor: 'text-violet-500',
    hoverBorder: 'hover:border-violet-500/30',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(139,92,246,0.12)]',
    winnerBorder: 'border-violet-500/20 group-hover:border-violet-500/50',
    winnerShadow: 'group-hover:shadow-[0_0_20px_rgba(139,92,246,0.3)]',
    hoverTitle: 'group-hover:text-violet-500',
    statHoverBg: 'group-hover:bg-violet-500/5',
    progressBg: 'bg-violet-500/10',
    progressFill: 'bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.6)]',
    crownColor: 'text-violet-500/40 group-hover:text-violet-500'
  },
  {
    name: 'rose',
    cardHeader: 'from-rose-500/15 to-transparent',
    iconColor: 'text-rose-500',
    hoverBorder: 'hover:border-rose-500/30',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(244,63,94,0.12)]',
    winnerBorder: 'border-rose-500/20 group-hover:border-rose-500/50',
    winnerShadow: 'group-hover:shadow-[0_0_20px_rgba(244,63,94,0.3)]',
    hoverTitle: 'group-hover:text-rose-500',
    statHoverBg: 'group-hover:bg-rose-500/5',
    progressBg: 'bg-rose-500/10',
    progressFill: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]',
    crownColor: 'text-rose-500/40 group-hover:text-rose-500'
  },
  {
    name: 'cyan',
    cardHeader: 'from-cyan-500/15 to-transparent',
    iconColor: 'text-cyan-500',
    hoverBorder: 'hover:border-cyan-500/30',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(6,182,212,0.12)]',
    winnerBorder: 'border-cyan-500/20 group-hover:border-cyan-500/50',
    winnerShadow: 'group-hover:shadow-[0_0_20px_rgba(6,182,212,0.3)]',
    hoverTitle: 'group-hover:text-cyan-500',
    statHoverBg: 'group-hover:bg-cyan-500/5',
    progressBg: 'bg-cyan-500/10',
    progressFill: 'bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]',
    crownColor: 'text-cyan-500/40 group-hover:text-cyan-500'
  }
];

const getElectionTheme = (index: number) =>
  electionColorThemes[index % electionColorThemes.length];

const statCards = [
  {
    label: 'Archived Elections',
    bg: 'bg-emerald-500/5',
    hoverBg: 'hover:bg-emerald-500/10',
    text: 'text-emerald-500',
    glow: 'drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]',
    border: 'border-emerald-500/5'
  },
  {
    label: 'Avg. Verified Turnout',
    bg: 'bg-amber-500/5',
    hoverBg: 'hover:bg-amber-500/10',
    text: 'text-amber-500',
    glow: 'drop-shadow-[0_0_10px_rgba(245,158,11,0.3)]',
    border: 'border-amber-500/5'
  },
  {
    label: 'Total Blockchain Votes',
    bg: 'bg-violet-500/5',
    hoverBg: 'hover:bg-violet-500/10',
    text: 'text-violet-500',
    glow: 'drop-shadow-[0_0_10px_rgba(139,92,246,0.3)]',
    border: 'border-violet-500/5'
  }
];

const getRegisteredVotersCount = async (): Promise<number> => {
  try {
    const response = await fetch('/api/dashboard/voters');
    if (!response.ok) throw new Error('Failed to fetch voters count');
    const data = await response.json();
    return data.count || 0;
  } catch (error) {
    console.error('Error fetching registered voters:', error);
    return 0;
  }
};

const getVotesForCandidateFromContract = async (
  candidateId: number,
  contractAddress: string
): Promise<number> => {
  if (typeof window === 'undefined' || !window.ethereum || !contractAddress)
    return 0;
  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const contract = new ethers.Contract(
      contractAddress,
      contractJson.abi,
      provider
    );
    const votes: bigint = await contract.getVotes(candidateId);
    return Number(votes);
  } catch (error) {
    console.error(
      `Error fetching votes for candidate ${candidateId} from contract ${contractAddress}:`,
      error
    );
    return 0;
  }
};

export default function ElectionHistory() {
  const [electionHistory, setElectionHistory] = useState<ElectionResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAllElectionData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [votersRes, candidatesRes, historyRes] = await Promise.all([
        getRegisteredVotersCount(),
        fetch('/api/candidates').then((res) => res.json()),
        fetch('/api/election/history').then((res) => res.json())
      ]);

      const registeredVoters = votersRes;
      const allCandidates = candidatesRes as Candidate[];
      const electionMetadata = historyRes as any[];

      const updatedElections = await Promise.all(
        electionMetadata.map(async (meta) => {
          const electionCandidates = allCandidates.filter((c) =>
            meta.candidateIds.includes(c.id)
          );

          if (!meta.contractAddress || electionCandidates.length === 0) {
            return {
              id: meta.id,
              year: meta.year,
              title: meta.name,
              contractAddress: meta.contractAddress || '',
              candidates: electionCandidates.map((c) => ({ ...c, votes: 0 })),
              winner: null,
              totalVotes: 0,
              turnout: 0,
              isLoading: false
            };
          }

          const candidatesWithVotes = await Promise.all(
            electionCandidates.map(async (candidate) => {
              const votes = await getVotesForCandidateFromContract(
                candidate.id,
                meta.contractAddress
              );
              return { ...candidate, votes };
            })
          );

          const totalVotes = candidatesWithVotes.reduce(
            (sum, candidate) => sum + candidate.votes,
            0
          );
          const winner = candidatesWithVotes.reduce(
            (prev, current) => (current.votes > prev.votes ? current : prev),
            candidatesWithVotes[0]
          );

          const turnout =
            registeredVoters > 0 ? (totalVotes / registeredVoters) * 100 : 0;

          return {
            id: meta.id,
            year: meta.year,
            title: meta.name,
            contractAddress: meta.contractAddress,
            candidates: candidatesWithVotes,
            winner: totalVotes > 0 ? winner : null,
            totalVotes,
            turnout: Math.round(turnout * 10) / 10,
            isLoading: false
          };
        })
      );

      setElectionHistory(updatedElections);
    } catch (error) {
      console.error('Error fetching election data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllElectionData();
  }, [fetchAllElectionData]);

  return (
    <PageContainer scrollable={true}>
      <main className="flex-1 overflow-auto p-4 sm:p-8">
        <div className="mx-auto max-w-6xl">
          <Card className="mb-8 border-white/10 bg-background/60 shadow-[0_0_40px_rgba(16,185,129,0.06)] backdrop-blur-md">
            <CardHeader>
              <CardTitle className="bg-gradient-to-r from-emerald-500 via-violet-500 to-amber-500 bg-clip-text text-center text-3xl font-extrabold text-transparent drop-shadow-sm">
                Election History
              </CardTitle>
              <CardDescription className="text-center">
                Real-time blockchain verified results from past elections
              </CardDescription>
            </CardHeader>
          </Card>

          <div className="space-y-6">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, index) => {
                const theme = getElectionTheme(index);
                const nameMatch =
                  theme.name === 'emerald'
                    ? 'bg-emerald-500/'
                    : theme.name === 'amber'
                    ? 'bg-amber-500/'
                    : theme.name === 'violet'
                    ? 'bg-violet-500/'
                    : theme.name === 'rose'
                    ? 'bg-rose-500/'
                    : 'bg-cyan-500/';
                return (
                  <Card key={index} className="overflow-hidden border-white/10">
                    <CardHeader
                      className={`border-b border-white/5 bg-gradient-to-r ${theme.cardHeader}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="space-y-2">
                          <Skeleton className={`h-6 w-48 ${nameMatch}10`} />
                          <Skeleton className={`h-4 w-24 ${nameMatch}10`} />
                        </div>
                        <Skeleton
                          className={`h-8 w-8 rounded ${nameMatch}10`}
                        />
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="grid gap-6 md:grid-cols-3">
                        <div className="flex justify-center md:justify-start">
                          <Skeleton
                            className={`h-[150px] w-[150px] rounded-full ${nameMatch}10`}
                          />
                        </div>
                        <div className="space-y-4 md:col-span-2">
                          <Skeleton className={`h-8 w-64 ${nameMatch}10`} />
                          <div className="grid grid-cols-2 gap-4">
                            <Skeleton
                              className={`h-20 w-full rounded-lg ${nameMatch}10`}
                            />
                            <Skeleton
                              className={`h-20 w-full rounded-lg ${nameMatch}10`}
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : electionHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/40 bg-background/20 py-20 text-center backdrop-blur-sm">
                <Search className="mb-4 h-16 w-16 text-muted-foreground/20" />
                <h3 className="text-xl font-bold text-foreground/70">
                  No History Available
                </h3>
                <p className="max-w-xs text-muted-foreground">
                  There are no archived elections recorded in the system yet.
                </p>
              </div>
            ) : (
              electionHistory.map((election, idx) => {
                const theme = getElectionTheme(idx);
                return (
                  <Card
                    key={election.id}
                    className={`group overflow-hidden border-white/10 transition-all duration-300 ${theme.hoverBorder} ${theme.hoverShadow}`}
                  >
                    <CardHeader
                      className={`border-b border-white/5 bg-gradient-to-r ${theme.cardHeader}`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="flex items-center text-xl font-bold text-foreground">
                            <Trophy
                              className={`mr-2 h-5 w-5 ${theme.iconColor}`}
                            />
                            {election.title}
                          </CardTitle>
                          <CardDescription className="mt-1 flex items-center text-muted-foreground">
                            <Calendar className="mr-1 h-4 w-4" />
                            {election.year}
                          </CardDescription>
                        </div>
                        <Crown
                          className={`h-8 w-8 transition-colors ${theme.crownColor}`}
                        />
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      {election.winner ? (
                        <div className="grid gap-6 md:grid-cols-3">
                          <div className="flex justify-center md:justify-start">
                            <div className="text-center">
                              <div
                                className={`relative mb-3 h-[150px] w-[150px] overflow-hidden rounded-full border-4 transition-all ${theme.winnerBorder} ${theme.winnerShadow}`}
                              >
                                <Image
                                  src={
                                    election.winner.image || '/placeholder.svg'
                                  }
                                  alt={election.winner.name}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                              <Badge
                                className={`${getPartyColor(
                                  election.winner.party
                                )} border font-medium`}
                              >
                                {election.winner.party}
                              </Badge>
                            </div>
                          </div>

                          <div className="space-y-4 md:col-span-2">
                            <div>
                              <h3
                                className={`mb-1 text-2xl font-extrabold text-foreground transition-colors ${theme.hoverTitle}`}
                              >
                                {election.winner.name}
                              </h3>
                              <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                                Elected Winner
                              </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div
                                className={`rounded-xl border border-white/5 bg-background/40 p-4 transition-colors ${theme.statHoverBg}`}
                              >
                                <p className="text-xs font-semibold uppercase text-muted-foreground">
                                  Votes Received
                                </p>
                                <p className="mt-1 text-2xl font-black text-foreground">
                                  {election.winner.votes.toLocaleString()}
                                </p>
                                <div
                                  className={`mt-2 h-1.5 w-full rounded-full ${theme.progressBg}`}
                                >
                                  <div
                                    className={`h-full rounded-full ${theme.progressFill}`}
                                    style={{
                                      width: `${
                                        election.totalVotes > 0
                                          ? (election.winner.votes /
                                              election.totalVotes) *
                                            100
                                          : 0
                                      }%`
                                    }}
                                  />
                                </div>
                                <p className="mt-2 text-xs text-muted-foreground">
                                  {election.totalVotes > 0
                                    ? (
                                        (election.winner.votes /
                                          election.totalVotes) *
                                        100
                                      ).toFixed(1)
                                    : '0.0'}
                                  % of total votes
                                </p>
                              </div>

                              <div
                                className={`rounded-xl border border-white/5 bg-background/40 p-4 transition-colors ${theme.statHoverBg}`}
                              >
                                <p className="text-xs font-semibold uppercase text-muted-foreground">
                                  Election Turnout
                                </p>
                                <p className="mt-1 text-2xl font-black text-foreground">
                                  {election.turnout}%
                                </p>
                                <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                                  <Vote className="h-3 w-3" />
                                  {election.totalVotes.toLocaleString()} total
                                  verified votes
                                </p>
                                <p
                                  className={`mt-1 truncate font-mono text-[10px] ${theme.iconColor} opacity-70`}
                                >
                                  Hash: {election.contractAddress}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div
                          className={`rounded-xl border border-dashed ${theme.iconColor} border-opacity-20 bg-gradient-to-r ${theme.cardHeader} py-10 text-center`}
                        >
                          <p className="font-bold text-foreground/70">
                            No Results Found
                          </p>
                          <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
                            Blockchain data could not be retrieved for this
                            election or no votes were cast.
                          </p>
                          <code className="mt-4 block truncate px-4 text-[10px] text-muted-foreground/50">
                            Addr: {election.contractAddress || 'N/A'}
                          </code>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>

          <Card className="mt-8 border-white/10 bg-background/40 shadow-xl backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-lg font-bold">
                Historical Statistics
              </CardTitle>
              <CardDescription>
                Aggregate data from all verified blockchain elections
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <Skeleton className="h-24 w-full rounded-xl bg-emerald-500/10" />
                  <Skeleton className="h-24 w-full rounded-xl bg-amber-500/10" />
                  <Skeleton className="h-24 w-full rounded-xl bg-violet-500/10" />
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {statCards.map((stat, i) => {
                    const values = [
                      electionHistory.length,
                      electionHistory.length > 0
                        ? Math.round(
                            electionHistory.reduce(
                              (sum, e) => sum + e.turnout,
                              0
                            ) / electionHistory.length
                          ) + '%'
                        : '0%',
                      electionHistory
                        .reduce((sum, e) => sum + e.totalVotes, 0)
                        .toLocaleString()
                    ];
                    return (
                      <div
                        key={stat.label}
                        className={`group relative rounded-xl border ${stat.border} ${stat.bg} p-5 text-center transition-all ${stat.hoverBg}`}
                      >
                        <p
                          className={`text-3xl font-black ${stat.text} ${stat.glow}`}
                        >
                          {values[i]}
                        </p>
                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                          {stat.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="mt-12 pb-8 text-center">
            <Button
              asChild
              size="lg"
              className="rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 px-8 shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:from-emerald-600 hover:to-cyan-600"
            >
              <Link href="/dashboard/vote">
                <Vote className="mr-2 h-5 w-5" />
                Cast Your Vote Now
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </PageContainer>
  );
}
