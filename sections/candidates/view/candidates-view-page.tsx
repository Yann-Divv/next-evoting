'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Info, Users, ChevronRight, Vote } from 'lucide-react';

type Candidate = {
  id: number;
  name: string;
  party: string;
  image: string;
  bio: string;
};

export default function CandidatesViewPage() {
  const router = useRouter();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'photos' | 'info'>('photos');

  useEffect(() => {
    const fetchCandidates = async () => {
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
        if (!res.ok) {
          console.error('Failed to fetch candidates:', res.statusText);
          return;
        }

        const data = await res.json();
        const filtered =
          candidateIds.length > 0
            ? (data ?? []).filter((c: Candidate) => candidateIds.includes(c.id))
            : data ?? [];
        setCandidates(filtered);
      } catch (error) {
        console.error('Error fetching candidates:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCandidates();
  }, []);

  return (
    <PageContainer scrollable={true}>
      <main className="flex-1 overflow-auto p-4 sm:p-8">
        <div className="mx-auto max-w-6xl space-y-8">
          {/* Header Card */}
          <Card className="group relative mb-8 overflow-hidden border-border/20 bg-background/40 shadow-lg backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:shadow-primary/20">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-blue-500/5 opacity-50" />
            <CardHeader className="relative z-10 py-6">
              <CardTitle className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text pb-2 text-center text-3xl font-extrabold text-transparent drop-shadow-sm sm:text-4xl">
                Candidates Gallery
              </CardTitle>
              <CardDescription className="text-center text-sm sm:text-base">
                Explore the profiles of candidates participating in the current
                election
              </CardDescription>
            </CardHeader>
          </Card>

          {isLoading ? (
            <Card className="h-[400px] w-full border-border/20 bg-background/40 backdrop-blur-xl">
              <Skeleton className="h-full w-full opacity-50" />
            </Card>
          ) : candidates.length === 0 ? (
            <Card className="border-border/20 bg-background/40 py-16 text-center shadow-sm backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center justify-center text-xl font-bold text-foreground">
                  <Info className="mr-2 text-primary drop-shadow-[0_0_8px_hsla(var(--primary),0.8)]" />
                  No Candidates Found
                </CardTitle>
                <CardDescription>
                  There are no candidates registered for this election yet.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Banner Concept */}
              <Card className="relative overflow-hidden border-border/20 bg-background/40 shadow-2xl backdrop-blur-xl transition-all duration-700">
                <div className="flex flex-col md:flex-row">
                  {/* Left Side: Content Area */}
                  <div className="relative min-h-[400px] flex-1 overflow-hidden p-6 sm:p-10">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-30" />

                    {viewMode === 'photos' ? (
                      /* Photos Mode: Merged Photos Layout */
                      <div className="relative z-10 flex h-full items-center justify-center">
                        <div className="flex -space-x-12 transition-all duration-500 hover:space-x-4 sm:-space-x-20">
                          {candidates.map((candidate, idx) => (
                            <div
                              key={candidate.id}
                              className="group/photo relative h-48 w-48 shrink-0 overflow-hidden rounded-2xl border-4 border-background/50 shadow-2xl transition-all duration-500 hover:z-50 hover:-translate-y-4 hover:scale-110 sm:h-64 sm:w-64"
                              style={{
                                zIndex: idx,
                                transform: `rotate(${
                                  (idx - (candidates.length - 1) / 2) * 5
                                }deg)`
                              }}
                            >
                              <Image
                                src={candidate.image}
                                alt={candidate.name}
                                fill
                                className="object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity group-hover/photo:opacity-100" />
                              <div className="absolute bottom-4 left-4 right-4 translate-y-4 opacity-0 transition-all group-hover/photo:translate-y-0 group-hover/photo:opacity-100">
                                <p className="text-sm font-bold text-white sm:text-base">
                                  {candidate.name}
                                </p>
                                <p className="text-xs text-white/80">
                                  {candidate.party}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      /* Info Mode: Details Layout */
                      <div className="custom-scrollbar relative z-10 h-full overflow-y-auto pr-2">
                        <div className="grid gap-8 md:grid-cols-2">
                          {candidates.map((candidate) => (
                            <div
                              key={candidate.id}
                              className="space-y-3 rounded-xl bg-white/5 p-4 backdrop-blur-md"
                            >
                              <div className="flex items-center gap-4">
                                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-primary/30">
                                  <Image
                                    src={candidate.image}
                                    alt={candidate.name}
                                    width={48}
                                    height={48}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <div>
                                  <h3 className="text-lg font-bold text-primary">
                                    {candidate.name}
                                  </h3>
                                  <p className="text-sm font-medium text-muted-foreground">
                                    {candidate.party}
                                  </p>
                                </div>
                              </div>
                              <p className="text-sm leading-relaxed text-foreground/80">
                                {candidate.bio}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Side: Toggle Button */}
                  <div className="flex w-full items-center justify-center border-t border-white/10 bg-white/5 p-6 md:w-24 md:flex-col md:border-l md:border-t-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        setViewMode(viewMode === 'photos' ? 'info' : 'photos')
                      }
                      className="group/toggle h-16 w-16 rounded-2xl bg-primary/10 transition-all hover:bg-primary/20 md:h-20 md:w-20"
                    >
                      <div className="flex flex-col items-center gap-1 transition-transform group-hover/toggle:scale-110">
                        {viewMode === 'photos' ? (
                          <>
                            <Info className="h-6 w-6 text-primary" />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                              Info
                            </span>
                          </>
                        ) : (
                          <>
                            <Users className="h-6 w-6 text-primary" />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                              Photos
                            </span>
                          </>
                        )}
                      </div>
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Navigation Button */}
              <div className="-ml-20 flex justify-center pt-4">
                <Button
                  size="lg"
                  onClick={() => router.push('/dashboard/vote')}
                  className="group relative h-14 min-w-[200px] gap-3 overflow-hidden rounded-full bg-primary px-8 text-lg font-bold shadow-[0_0_20px_rgba(var(--primary),0.3)] transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(var(--primary),0.5)]"
                >
                  <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%)] bg-[length:250%_250%] transition-all duration-1000 group-hover:bg-[position:100%_100%]" />
                  <Vote className="h-6 w-6" />
                  Lanjut Vote
                  <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </PageContainer>
  );
}
