'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { getVotesForCandidate } from '@/utils/getContract';
import { Skeleton } from '@/components/ui/skeleton';
import { Breadcrumbs } from '@/components/breadcrumbs';

type Candidate = {
  id: number;
  name: string;
  party: string;
  image: string;
  bio: string;
  votes: number;
};

export default function ElectionResultsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  // Breadcrumb items
  const breadcrumbItems = [
    { title: 'Dashboard', link: '/admin' },
    { title: 'Election Results', link: '/admin/results' }
  ];

  // Fetch candidates from API
  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    setIsLoading(true);
    try {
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

      const res = await fetch('/api/candidates');
      const data = await res.json();
      const filtered =
        candidateIds.length > 0
          ? (data ?? []).filter((c: Candidate) => candidateIds.includes(c.id))
          : data ?? [];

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

      setCandidates(candidatesWithVotes);
    } catch (error) {
      console.error('Error fetching candidates', error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalVotes = candidates.reduce((sum, c) => sum + c.votes, 0);

  return (
    <PageContainer scrollable={true}>
      <div className="space-y-4">
        <Breadcrumbs items={breadcrumbItems} />
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Election Results
            </h1>
            <p className="text-sm text-muted-foreground">
              View the results of the current election.
            </p>
          </div>
        </div>
        <Card>
          <CardHeader>
            {/* <CardTitle>Results Summary</CardTitle> */}
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Image</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Party</TableHead>
                  <TableHead>Votes</TableHead>
                  <TableHead className="hidden md:table-cell">
                    Percentage
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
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
                          <div className="flex flex-col gap-1">
                            <Skeleton className="mb-1 h-3 w-full" />
                            <Skeleton className="h-3 w-10" />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  : candidates.map((candidate) => {
                      const percentage =
                        totalVotes > 0
                          ? ((candidate.votes / totalVotes) * 100).toFixed(1)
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
                    })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
