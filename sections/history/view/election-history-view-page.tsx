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
          <Card className="mb-8 border-white/10 bg-background/60 shadow-[0_0_40px_rgba(var(--primary),0.05)] backdrop-blur-md">
            <CardHeader>
              <CardTitle className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-center text-3xl font-extrabold text-transparent drop-shadow-sm">
                Election History
              </CardTitle>
              <CardDescription className="text-center">
                Real-time blockchain verified results from past elections
              </CardDescription>
            </CardHeader>
          </Card>

          <div className="space-y-6">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, index) => (
                <Card key={index} className="overflow-hidden border-white/10">
                  <CardHeader className="border-b border-white/5 bg-primary/5">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <Skeleton className="h-6 w-48 bg-primary/10" />
                        <Skeleton className="h-4 w-24 bg-primary/10" />
                      </div>
                      <Skeleton className="h-8 w-8 rounded bg-primary/10" />
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="grid gap-6 md:grid-cols-3">
                      <div className="flex justify-center md:justify-start">
                        <Skeleton className="h-[150px] w-[150px] rounded-full bg-primary/10" />
                      </div>
                      <div className="space-y-4 md:col-span-2">
                        <Skeleton className="h-8 w-64 bg-primary/10" />
                        <div className="grid grid-cols-2 gap-4">
                          <Skeleton className="h-20 w-full rounded-lg bg-primary/10" />
                          <Skeleton className="h-20 w-full rounded-lg bg-primary/10" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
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
              electionHistory.map((election) => (
                <Card
                  key={election.id}
                  className="group overflow-hidden border-white/10 transition-all duration-300 hover:border-primary/30 hover:shadow-[0_0_30px_rgba(var(--primary),0.1)]"
                >
                  <CardHeader className="border-b border-white/5 bg-gradient-to-r from-primary/10 to-transparent">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center text-xl font-bold text-foreground">
                          <Trophy className="mr-2 h-5 w-5 text-primary" />
                          {election.title}
                        </CardTitle>
                        <CardDescription className="mt-1 flex items-center text-muted-foreground">
                          <Calendar className="mr-1 h-4 w-4" />
                          {election.year}
                        </CardDescription>
                      </div>
                      <Crown className="h-8 w-8 text-primary/40 transition-colors group-hover:text-primary" />
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    {election.winner ? (
                      <div className="grid gap-6 md:grid-cols-3">
                        <div className="flex justify-center md:justify-start">
                          <div className="text-center">
                            <div className="relative mb-3 h-[150px] w-[150px] overflow-hidden rounded-full border-4 border-primary/20 transition-all group-hover:border-primary/50 group-hover:shadow-[0_0_20px_rgba(var(--primary),0.3)]">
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
                            <h3 className="mb-1 text-2xl font-extrabold text-foreground transition-colors group-hover:text-primary">
                              {election.winner.name}
                            </h3>
                            <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                              Elected Winner
                            </p>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="rounded-xl border border-white/5 bg-background/40 p-4 transition-colors group-hover:bg-primary/5">
                              <p className="text-xs font-semibold uppercase text-muted-foreground">
                                Votes Received
                              </p>
                              <p className="mt-1 text-2xl font-black text-foreground">
                                {election.winner.votes.toLocaleString()}
                              </p>
                              <div className="mt-2 h-1.5 w-full rounded-full bg-primary/10">
                                <div
                                  className="h-full rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.6)]"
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

                            <div className="rounded-xl border border-white/5 bg-background/40 p-4 transition-colors group-hover:bg-primary/5">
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
                              <p className="mt-1 truncate font-mono text-[10px] text-primary/60">
                                Hash: {election.contractAddress}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-primary/20 bg-primary/5 py-10 text-center">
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
              ))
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
                  <Skeleton className="h-24 w-full rounded-xl bg-primary/10" />
                  <Skeleton className="h-24 w-full rounded-xl bg-primary/10" />
                  <Skeleton className="h-24 w-full rounded-xl bg-primary/10" />
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="group relative rounded-xl border border-white/5 bg-primary/5 p-5 text-center transition-all hover:bg-primary/10">
                    <p className="text-3xl font-black text-primary drop-shadow-[0_0_10px_rgba(var(--primary),0.3)]">
                      {electionHistory.length}
                    </p>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                      Archived Elections
                    </p>
                  </div>
                  <div className="group relative rounded-xl border border-white/5 bg-primary/5 p-5 text-center transition-all hover:bg-primary/10">
                    <p className="text-3xl font-black text-primary drop-shadow-[0_0_10px_rgba(var(--primary),0.3)]">
                      {electionHistory.length > 0
                        ? Math.round(
                            electionHistory.reduce(
                              (sum, e) => sum + e.turnout,
                              0
                            ) / electionHistory.length
                          )
                        : 0}
                      %
                    </p>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                      Avg. Verified Turnout
                    </p>
                  </div>
                  <div className="group relative rounded-xl border border-white/5 bg-primary/5 p-5 text-center transition-all hover:bg-primary/10">
                    <p className="text-3xl font-black text-primary drop-shadow-[0_0_10px_rgba(var(--primary),0.3)]">
                      {electionHistory
                        .reduce((sum, e) => sum + e.totalVotes, 0)
                        .toLocaleString()}
                    </p>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                      Total Blockchain Votes
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="mt-12 pb-8 text-center">
            <Button
              asChild
              size="lg"
              className="rounded-full bg-primary px-8 shadow-[0_0_20px_rgba(var(--primary),0.4)] hover:bg-primary/90"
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
