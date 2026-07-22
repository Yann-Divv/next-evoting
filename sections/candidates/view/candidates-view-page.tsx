'use client';
import { useEffect, useState } from 'react';
import PageContainer from '@/components/layout/page-container';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Info } from 'lucide-react';

type Candidate = {
  id: number;
  name: string;
  party: string;
  image: string;
  bio: string;
};

export default function CandidatesViewPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(
    null
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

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
      <main className="flex-1 overflow-auto p-8">
        <div className="mx-auto max-w-6xl">
          <Card className="group relative mb-8 overflow-hidden border-border/20 bg-background/40 shadow-lg backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:shadow-primary/20">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-blue-500/5 opacity-50" />
            <CardHeader className="relative z-10 ">
              <CardTitle className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text pb-2 text-center text-4xl font-extrabold text-transparent drop-shadow-sm">
                Candidates
              </CardTitle>
              <CardDescription className="text-center">
                Learn about the candidates running in the active election
              </CardDescription>
            </CardHeader>
          </Card>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, index) => (
                <Card
                  key={index}
                  className="overflow-hidden border-border/20 bg-background/40 backdrop-blur-xl"
                >
                  <Skeleton className="h-48 w-full opacity-50" />
                  <CardHeader>
                    <Skeleton className="mb-2 h-6 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="mb-2 h-4 w-full" />
                    <Skeleton className="mb-2 h-4 w-5/6" />
                    <Skeleton className="h-4 w-4/6" />
                  </CardContent>
                  <CardFooter>
                    <Skeleton className="h-10 w-full" />
                  </CardFooter>
                </Card>
              ))
            ) : candidates.length === 0 ? (
              <div className="col-span-full">
                <Card className="border-border/20 bg-background/40 py-10 text-center shadow-sm backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-center text-xl font-bold text-foreground">
                      <Info className="mr-2 text-primary drop-shadow-[0_0_8px_hsla(var(--primary),0.8)]" />
                      Candidates Empty!
                    </CardTitle>
                    <CardDescription className="dark:text-gray-100">
                      There are no candidates registered yet.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </div>
            ) : (
              candidates.map((candidate) => (
                <Card
                  key={candidate.id}
                  className="group flex flex-col justify-between overflow-hidden border-border/20 bg-background/40 shadow-sm backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-primary/30"
                >
                  <div className="relative overflow-hidden">
                    <Image
                      src={candidate.image}
                      alt={candidate.name}
                      width={300}
                      height={400}
                      className="h-56 w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  </div>
                  <CardHeader>
                    <CardTitle>{candidate.name}</CardTitle>
                    <CardDescription>{candidate.party}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="line-clamp-3">{candidate.bio}</p>
                  </CardContent>
                  <CardFooter>
                    <Button
                      className="w-full transition-all duration-300 hover:shadow-[0_0_15px_hsla(var(--primary),0.5)]"
                      onClick={() => {
                        setSelectedCandidate(candidate);
                        setIsDialogOpen(true);
                      }}
                    >
                      Learn More
                    </Button>
                  </CardFooter>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Dialog tampil hanya saat kandidat dipilih */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        {selectedCandidate && (
          <DialogContent className="border-white/10 bg-background/60 shadow-[0_0_40px_hsla(var(--primary),0.1)] backdrop-blur-2xl sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{selectedCandidate.name}</DialogTitle>
              <DialogDescription>{selectedCandidate.party}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <Image
                src={selectedCandidate.image}
                alt={selectedCandidate.name}
                width={300}
                height={400}
                className="h-48 w-full rounded-md object-cover"
              />
              <p>{selectedCandidate.bio}</p>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </PageContainer>
  );
}
