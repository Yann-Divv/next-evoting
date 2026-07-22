'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  ChevronRight,
  BarChart,
  Home,
  Users,
  HelpCircle,
  Settings,
  CheckCircle,
  Copy,
  Download,
  Share2,
  View,
  Info,
  Vote,
  Lock,
  KeyRound,
  History
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { vote } from '@/lib/actions/vote';
import { toast } from '@/components/ui/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import confetti from 'canvas-confetti';

type Candidate = {
  id: number;
  name: string;
  party: string;
  votes: number;
  image: string;
  bio: string;
};

export default function VoteViewPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(
    null
  );
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [transactionId, setTransactionId] = useState<string>('');
  const [hasVoted, setHasVoted] = useState(false);
  const [alreadyVote, setAlreadyVote] = useState(false);
  const [confirmationCode, setConfirmationCode] = useState('');
  const [timestamp, setTimestamp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCandidatesLoading, setIsCandidatesLoading] = useState(true);
  // kondisi waktu voting
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [loadingVoteDate, setLoadingVoteDate] = useState(true);
  const [electionName, setElectionName] = useState<string>('');

  // Status user dari API (selalu fresh)
  const [userStatus, setUserStatus] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<
    'loading' | 'authenticated' | 'unauthenticated'
  >('loading');
  const [showNotVerifiedDialog, setShowNotVerifiedDialog] = useState(false);

  // contact admin
  // Set number admin for admin
  const adminNumber = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP;
  const message = encodeURIComponent(
    `Hi Admin, I need help regarding the verification of voting process.`
  );
  const whatsappLink = `https://wa.me/${adminNumber}?text=${message}`;

  // Fetch status user terbaru dari API
  useEffect(() => {
    const fetchUserStatus = async () => {
      setAuthStatus('loading');
      try {
        const res = await fetch('/api/user/status');
        if (!res.ok) {
          setAuthStatus('unauthenticated');
          return;
        }
        const data = await res.json();
        setUserStatus(data.status);
        setAuthStatus('authenticated');
        if (data.status === 'Not Verified') {
          setShowNotVerifiedDialog(true);
        }
      } catch {
        setAuthStatus('unauthenticated');
      }
    };
    fetchUserStatus();
  }, []);

  useEffect(() => {
    // Generate a random confirmation code
    const generateCode = () => {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let result = '';
      for (let i = 0; i < 12; i++) {
        if (i > 0 && i % 4 === 0) result += '-';
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    };

    // Set the confirmation code and timestamp
    setConfirmationCode(generateCode());
    setTimestamp(new Date().toLocaleString());
  }, []);

  const copyConfirmationCode = () => {
    navigator.clipboard.writeText(confirmationCode);
    toast({
      title: 'Copied to clipboard',
      description: 'Your confirmation code has been copied to your clipboard.'
    });
  };

  const downloadReceipt = () => {
    // In a real application, this would generate a PDF receipt
    toast({
      title: 'Receipt Downloaded',
      description: 'Your voting receipt has been downloaded.'
    });
  };

  // handl fetch data candidates
  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const settingsRes = await fetch('/api/election/settings');
        let candidateIds: number[] = [];

        if (settingsRes.ok) {
          const settings = await settingsRes.json();
          if (typeof settings?.name === 'string') {
            setElectionName(settings.name);
          }
          if (settings?.schedule?.from && settings?.schedule?.to) {
            setFromDate(new Date(settings.schedule.from));
            setToDate(new Date(settings.schedule.to));
          }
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
        setIsCandidatesLoading(false);
        setLoadingVoteDate(false);
      }
    };

    fetchCandidates();
  }, []);

  const electionTitle = electionName || 'Election';

  const handleVote = (candidate: Candidate) => {
    if (userStatus === 'Not Verified') {
      setShowNotVerifiedDialog(true);
      return; // stop proses vote
    }
    setSelectedCandidate(candidate);
    setShowConfirmation(true);
  };

  const confirmVote = async () => {
    if (userStatus === 'Not Verified') {
      setShowNotVerifiedDialog(true);
      return;
    }

    if (selectedCandidate) {
      setShowConfirmation(false);
      setIsLoading(true);
      try {
        // first send voting/transaction to smart contract
        const tx = await vote(selectedCandidate.id); // vote returns transaction, vote di blockchain
        await tx.wait();

        // then save tx hash to state
        setTransactionId(tx.hash); // save tx hash as transaction ID

        // save to local storage
        // localStorage.setItem('transactionId', tx.hash);
        // localStorage.setItem('timestamp', new Date().toISOString());

        // update: call api for changing to has voted on database
        const res = await fetch('/api/vote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            candidateId: selectedCandidate.id,
            txHash: tx.hash
          })
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || 'Failed to vote');
        }

        // update ui
        setCandidates(
          candidates.map((c) =>
            c.id === selectedCandidate.id ? { ...c, votes: c.votes + 1 } : c
          )
        );
        setHasVoted(true);

        // Refresh status user setelah voting (agar status hasVoted langsung update)
        try {
          const statusRes = await fetch('/api/user/status');
          if (statusRes.ok) {
            const statusData = await statusRes.json();
            setUserStatus(statusData.status);
          }
        } catch {}

        // then show toast for succes and finish voting
        toast({
          title: 'Vote successful',
          description: `You voted for ${selectedCandidate.name}`,
          variant: 'default'
        });
      } catch (error: any) {
        // ...existing code...
        let errorMessage = 'Voting failed. Please try again.';
        if (error?.message === 'MetaMask is not installed') {
          errorMessage =
            'MetaMask is not installed. Please install MetaMask extension to continue voting.';
        } else if (
          error?.code === 4001 ||
          error?.message?.includes('user rejected')
        ) {
          errorMessage =
            'Transaction was rejected. Please approve the transaction to vote.';
        } else if (error?.message?.includes('network')) {
          errorMessage =
            'Network error. Please check your connection and try again.';
        } else if (error?.message?.includes('insufficient funds')) {
          errorMessage =
            'Insufficient funds for gas fees. Please add ETH to your wallet.';
        } else if (error?.reason) {
          errorMessage = error.reason;
        } else if (error?.error?.message) {
          errorMessage = error.error.message;
        } else if (error?.data?.message) {
          errorMessage = error.data.message;
        }
        toast({
          title: 'Voting failed',
          description: errorMessage,
          variant: 'destructive'
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  // fetching if user has voted or no
  useEffect(() => {
    const fetchVoteStatus = async () => {
      const res = await fetch('/api/user/status');
      const data = await res.json();
      setAlreadyVote(data.hasVoted); // true / false dari backend
    };

    fetchVoteStatus();
  }, []);

  // // load dari local storage
  // useEffect(() => {
  //   const savedTxHash = localStorage.getItem('transactionId');
  //   const savedTimestamp = localStorage.getItem('timestamp');

  //   if (savedTxHash) {
  //     setTransactionId(savedTxHash);
  //     setHasVoted(true);
  //   }

  //   if (savedTimestamp) {
  //     const formattedTimestamp = new Date(savedTimestamp).toLocaleString();
  //     setTimestamp(formattedTimestamp);
  //   }

  // }, [alreadyVote]);

  // if (authStatus === "loading") {
  //     return (
  //     <PageContainer scrollable={true}>
  //       <main className="flex-1 p-8 overflow-auto">
  //         <div className="max-w-6xl mx-auto">
  //           <Card>
  //             <CardHeader>
  //               <CardTitle>Loading...</CardTitle>
  //               <CardDescription>Please wait while we verify your session</CardDescription>
  //             </CardHeader>
  //           </Card>
  //         </div>
  //       </main>
  //     </PageContainer>
  //   )
  // }

  const now = new Date();

  if (loadingVoteDate || !fromDate || !toDate) {
    return (
      <PageContainer scrollable={true}>
        <main className="flex-1 overflow-auto p-6 md:p-8">
          <div className="mx-auto max-w-6xl space-y-8">
            {/* Header Card Skeleton */}
            <Card className="border-border/20 bg-background/40 shadow-sm backdrop-blur-xl">
              <CardHeader>
                <Skeleton className="mx-auto mb-2 h-8 w-1/2 bg-slate-700" />
                <Skeleton className="mx-auto h-4 w-3/4 bg-slate-700" />
              </CardHeader>
            </Card>

            {/* Candidates Section Skeleton */}
            <Card className="border-border/20 bg-background/40 shadow-sm backdrop-blur-xl">
              <CardHeader>
                <Skeleton className="mb-2 h-6 w-1/4 opacity-50" />
                <Skeleton className="h-4 w-1/2 opacity-50" />
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Card
                      key={i}
                      className="overflow-hidden border-border/20 bg-background/40 backdrop-blur-xl"
                    >
                      <Skeleton className="h-40 w-full opacity-50" />
                      <CardHeader>
                        <Skeleton className="mb-2 h-4 w-1/2 bg-slate-700" />
                        <Skeleton className="h-3 w-1/3 bg-slate-700" />
                      </CardHeader>
                      <CardFooter>
                        <Skeleton className="h-9 w-full rounded-md bg-slate-700" />
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </PageContainer>
    );
  }

  // The date of the voting day not started (belum dimulai)
  if (now < fromDate) {
    return (
      <PageContainer scrollable={true}>
        <main className="flex-1 overflow-auto p-6 md:p-8">
          <div className="mx-auto max-w-6xl">
            {/* header */}
            <Card className="mb-8 border-border/20 bg-background/40 shadow-sm backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-center text-xl font-bold text-foreground">
                  {electionTitle}
                </CardTitle>
                <CardDescription className="text-center text-muted-foreground">
                  Cast your vote for the next leader
                </CardDescription>
              </CardHeader>
            </Card>
            {/* content */}
            <Card className="border border-yellow-500/20 bg-background/40 shadow-[0_0_20px_rgba(234,179,8,0.1)] backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center font-bold text-yellow-300">
                  <Info className="mr-2" />
                  Voting has not started yet!
                </CardTitle>
                <CardDescription className="text-yellow-100">
                  Voting will go live on{' '}
                  <span className="font-semibold">
                    {fromDate.toLocaleDateString('en-GB', {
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
        </main>
      </PageContainer>
    );
  }

  // The date of the voting day completed (sudah selesai)
  if (now > toDate) {
    return (
      <PageContainer scrollable={true}>
        <main className="flex-1 overflow-auto p-6 md:p-8">
          <div className="mx-auto max-w-6xl">
            {/* header */}
            <Card className="mb-8 border-border/20 bg-background/40 shadow-sm backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-center text-xl font-bold text-foreground">
                  {electionTitle}
                </CardTitle>
                <CardDescription className="text-center text-muted-foreground">
                  Pemilihan Presiden BEM Universitas Putra Bangsa
                </CardDescription>
              </CardHeader>
            </Card>
            {/* content */}
            <Card className="border border-green-500/20 bg-background/40 shadow-[0_0_20px_rgba(34,197,94,0.1)] backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center font-bold text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]">
                  <Info className="mr-2" />
                  Voting already finished!
                </CardTitle>
                <CardDescription className="text-green-100">
                  Voting completed on{' '}
                  <span className="font-semibold">
                    {toDate.toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true,
                      timeZone: 'Asia/Jakarta'
                    })}
                  </span>
                  . Thank you for participating.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </main>
      </PageContainer>
    );
  }

  // If the user is not verified, it will render this ui
  //   if (authStatus === "authenticated" && userStatus !== "Verified") {
  //   return (
  //       <PageContainer scrollable={true}>
  //         <main className="flex-1 p-8 overflow-auto">
  //           <div className="max-w-6xl mx-auto">
  //             {/* Dialog Not Verified Status */}
  //               <Dialog open={showNotVerifiedDialog} onOpenChange={setShowNotVerifiedDialog}>
  //                 <DialogContent className="max-w-md">
  //                   <DialogHeader>
  //                     <DialogTitle>Account Not Verified</DialogTitle>
  //                       <p className="text-sm text-gray-700 dark:text-gray-300">
  //                         Your account is not verified. Please contact the admin to verify your account.
  //                       </p>
  //                   </DialogHeader>
  //                   <DialogFooter>
  //                     <Button onClick={() => setShowNotVerifiedDialog(false)} variant="secondary">
  //                       Close
  //                     </Button>
  //                   </DialogFooter>
  //                 </DialogContent>
  //               </Dialog>
  //             <Card className="bg-gray-100 dark:bg-gray-900">
  //               <CardHeader>
  //                 <CardTitle className="flex items-center text-gray-800 dark:text-gray-200 font-bold">
  //                   <Info className="mr-2" />
  //                   You are not allowed to vote
  //                 </CardTitle>
  //                 <CardDescription className="dark:text-red-100">
  //                   Please{" "}
  //                   <a
  //                   href={whatsappLink}
  //                   target='_blank'
  //                   rel="noopener noreferrer"
  //                   className="text-primary underline-offset-4 hover:underline"
  //                   >
  //                     Contact Admin
  //                   </a>{" "}
  //                   to verify your account and then re-login to proceed with voting process.
  //                 </CardDescription>
  //               </CardHeader>
  //             </Card>
  //           </div>
  //         </main>
  //       </PageContainer>
  //   )
  // }

  if (alreadyVote) {
    return (
      <PageContainer scrollable={true}>
        <main className="flex-1 overflow-auto p-6 md:p-8">
          <div className="mx-auto max-w-6xl">
            {/* header */}
            <Card className="mb-8 border-border/20 bg-background/40 shadow-sm backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-center text-xl font-bold text-foreground">
                  {electionTitle}
                </CardTitle>
                <CardDescription className="text-center text-muted-foreground">
                  Cast your vote for the next leader
                </CardDescription>
              </CardHeader>
            </Card>
            {/* content */}
            <Card className="border border-green-500/20 bg-background/40 shadow-[0_0_20px_rgba(34,197,94,0.1)] backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center font-bold text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]">
                  <Vote className="mr-2" />
                  You have already voted!
                </CardTitle>
                <CardDescription className="text-green-100">
                  Thank you for participating in the election.
                </CardDescription>
              </CardHeader>
            </Card>
            {/* Receipt
            <div className="max-w-md mx-auto mt-8">
              <Card className="border-green-200 dark:border-green-800 shadow-lg">
                <CardHeader className="text-center bg-green-50 dark:bg-green-900 rounded-t-lg border-b border-green-100 dark:border-green-800">
                  <div className="mx-auto mb-4 bg-green-100 dark:bg-green-800 p-3 rounded-full inline-flex">
                    <CheckCircle className="h-12 w-12 text-green-600" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-green-700 dark:text-green-300">
                    Vote Successfully Cast!
                  </CardTitle>
                  <CardDescription className="text-green-600 dark:text-green-400">
                    Your vote has been securely recorded
                  </CardDescription>
                </CardHeader>

                <CardContent className="pt-6 space-y-6">
                  <Alert className="bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-800">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertTitle className="dark:text-green-300">Thank you for participating</AlertTitle>
                    <AlertDescription className="dark:text-green-400">
                      Your vote has been anonymously and securely recorded in our system.
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-300">Transaction ID</h3>
                      <div className="mt-1 flex items-center">
                        <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-sm font-mono flex-1 text-gray-800 dark:text-gray-100">
                        {transactionId.slice(0, 6)}...{transactionId.slice(-4)}
                        </code>
                        <Button variant="ghost" size="icon" onClick={() => {
                                navigator.clipboard.writeText(transactionId)
                                toast({ title: "Copied", description: "Transaction ID copied." })
                              }} 
                            className="ml-2">
                          <Copy className="h-4 w-4" />
                          <span className="sr-only">Copy Transaction ID</span>
                        </Button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-300">Timestamp</h3>
                      <p className="mt-1 text-sm text-gray-700 dark:text-gray-200">{timestamp}</p>
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-300">Election</h3>
                      <p className="mt-1 text-sm text-gray-700 dark:text-gray-200">{electionTitle}</p>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex flex-col space-y-3">
                  <div className="grid grid-cols-2 gap-3 w-full">
                  <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => window.open(`https://sepolia.etherscan.io/tx/${transactionId}`, '_blank')}
                    >
                      <View className="h-4 w-4 mr-2" />
                      View Detail
                  </Button>
                  <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        const url = `https://sepolia.etherscan.io/tx/${transactionId}`
                        navigator.clipboard.writeText(url)
                        toast({
                          title: "Share Link Generated",
                          description: "A link to verify your participation has been copied to clipboard.",
                        })
                      }}
                    >
                      <Share2 className="h-4 w-4 mr-2" />
                      Share Receipt
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            </div> */}
          </div>
        </main>
      </PageContainer>
    );
  }

  return (
    <PageContainer scrollable={true}>
      <main className="flex-1 overflow-auto p-6 md:p-8">
        <div className="mx-auto max-w-7xl">
          {/* Header Utama */}
          <div className="mb-6">
            <div className="flex flex-col justify-between gap-4 border-b border-border/20 pb-4 md:flex-row md:items-center">
              <div>
                <h1 className="mb-1 bg-gradient-to-r from-primary to-blue-400 bg-clip-text pb-1 text-3xl font-extrabold tracking-tight text-transparent drop-shadow-sm md:text-4xl">
                  CAST YOUR VOTE
                </h1>
                <p className="font-mono text-sm uppercase tracking-widest text-muted-foreground md:text-base">
                  Pilih satu Kandidat · Suara Tercatat di Blockchain
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="rounded-md border border-primary/30 bg-primary/20 px-4 py-2 text-sm font-bold uppercase tracking-wider text-primary shadow-[0_0_10px_hsla(var(--primary),0.2)] backdrop-blur-md">
                  Voting Open
                </div>
              </div>
            </div>
          </div>

          {/* Card Informasi Election */}
          <Card className="mb-8 border-border/20 bg-background/40 shadow-lg backdrop-blur-xl transition-all duration-300 hover:shadow-primary/10">
            <CardContent className="p-6">
              <div className="flex flex-col items-center gap-6 md:flex-row">
                <div className="flex-shrink-0">
                  <div className="rounded-full border border-primary/20 bg-background/50 p-4 shadow-[0_0_15px_hsla(var(--primary),0.1)]">
                    <Info className="h-8 w-8 text-primary drop-shadow-[0_0_8px_hsla(var(--primary),0.8)]" />
                  </div>
                </div>
                <div className="flex-1">
                  <h2 className="mb-2 text-xl font-black tracking-tight text-foreground md:text-2xl">
                    {electionTitle.toUpperCase()}
                  </h2>
                  <p className="mb-4 text-base text-muted-foreground">
                    Suara kamu akan dienkripsi dan disimpan di blockchain
                    Ethereum. Tidak bisa diubah setelah dikonfirmasi.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <div className="flex items-center gap-2 rounded-md border border-white/5 bg-background/50 px-3 py-1.5 font-mono text-xs text-muted-foreground shadow-sm">
                      <Lock className="h-3 w-3 text-primary" />
                      <span>END-TO-END ENCRYPTED</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-md border border-white/5 bg-background/50 px-3 py-1.5 font-mono text-xs text-muted-foreground shadow-sm">
                      <KeyRound className="h-3 w-3 text-primary" />
                      <span>ON-CHAIN RECORD</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-md border border-white/5 bg-background/50 px-3 py-1.5 font-mono text-xs text-muted-foreground shadow-sm">
                      <History className="h-3 w-3 text-primary" />
                      <span>1 VOTE PER USER</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {!hasVoted ? (
            <Card className="mb-8 border-border/20 bg-background/40 shadow-sm backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-foreground">
                  Kandidat
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Pilih kandidat untuk memberikan suara Anda
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {isCandidatesLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <Card
                        key={i}
                        className="overflow-hidden border-border/20 bg-background/40 backdrop-blur-xl"
                      >
                        <Skeleton className="h-40 w-full opacity-50" />
                        <CardHeader>
                          <Skeleton className="mb-2 h-4 w-1/2 opacity-50" />
                          <Skeleton className="h-3 w-1/3 opacity-50" />
                        </CardHeader>
                        <CardFooter>
                          <Skeleton className="h-9 w-full rounded-md opacity-50" />
                        </CardFooter>
                      </Card>
                    ))
                  ) : candidates.length === 0 ? (
                    <div className="col-span-full py-10 text-center text-muted-foreground">
                      Tidak ada kandidat terdaftar saat ini.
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
                            height={300}
                            className="h-48 w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                        </div>
                        <CardHeader>
                          <CardTitle className="text-lg text-foreground">
                            {candidate.name}
                          </CardTitle>
                          <CardDescription className="text-muted-foreground">
                            {candidate.party}
                          </CardDescription>
                        </CardHeader>
                        <CardFooter>
                          <Button
                            className="w-full transition-all duration-300 hover:shadow-[0_0_15px_hsla(var(--primary),0.5)]"
                            onClick={() => handleVote(candidate)}
                          >
                            Vote <ChevronRight className="ml-2 h-4 w-4" />
                          </Button>
                        </CardFooter>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            // receipt succes voting
            <div className="mx-auto max-w-md">
              <Card className="relative overflow-hidden border border-green-500/30 bg-background/60 shadow-[0_0_30px_rgba(34,197,94,0.15)] backdrop-blur-xl">
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-green-500/10 to-transparent" />
                <CardHeader className="relative z-10 rounded-t-lg border-b border-green-500/20 text-center">
                  <div className="mx-auto mb-4 inline-flex rounded-full border border-green-500/30 bg-background/50 p-3 shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                    <CheckCircle className="h-10 w-10 text-green-500 drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
                  </div>
                  <CardTitle className="text-xl font-bold text-green-500 drop-shadow-sm">
                    Vote Successfully Cast!
                  </CardTitle>
                  <CardDescription className="text-green-500/80">
                    Suara Anda telah tersimpan dengan aman
                  </CardDescription>
                </CardHeader>

                <CardContent className="relative z-10 space-y-5 pt-5">
                  <Alert className="border border-green-500/30 bg-green-500/5 backdrop-blur-sm">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <AlertTitle className="font-bold text-green-500">
                      Terima Kasih Telah Berpartisipasi
                    </AlertTitle>
                    <AlertDescription className="text-green-500/80">
                      Suara Anda telah tercatat secara anonim dan aman di sistem
                      kami.
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground">
                        Transaction ID
                      </h3>
                      <div className="mt-1 flex items-center">
                        <code className="flex-1 rounded border border-white/5 bg-background/50 px-2 py-1 font-mono text-xs text-foreground">
                          {transactionId.slice(0, 6)}...
                          {transactionId.slice(-4)}
                        </code>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            navigator.clipboard.writeText(transactionId);
                            toast({
                              title: 'Copied',
                              description: 'Transaction ID copied.'
                            });
                          }}
                          className="ml-2 text-muted-foreground hover:text-foreground"
                        >
                          <Copy className="h-4 w-4" />
                          <span className="sr-only">Copy Transaction ID</span>
                        </Button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground">
                        Timestamp
                      </h3>
                      <p className="mt-1 text-sm text-foreground">
                        {timestamp}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground">
                        Election
                      </h3>
                      <p className="mt-1 text-sm text-foreground">
                        {electionTitle}
                      </p>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="relative z-10 flex flex-col space-y-3">
                  <div className="grid w-full grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      className="w-full border-green-500/30 text-green-500 transition-all hover:bg-green-500/10 hover:text-green-400"
                      onClick={() =>
                        window.open(
                          `https://sepolia.etherscan.io/tx/${transactionId}`,
                          '_blank'
                        )
                      }
                    >
                      <View className="mr-2 h-4 w-4" />
                      View Detail
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full border-green-500/30 text-green-500 transition-all hover:bg-green-500/10 hover:text-green-400"
                      onClick={() => {
                        const url = `https://sepolia.etherscan.io/tx/${transactionId}`;
                        navigator.clipboard.writeText(url);
                        toast({
                          title: 'Share Link Generated',
                          description:
                            'Link untuk verifikasi partisipasi Anda telah disalin.'
                        });
                      }}
                    >
                      <Share2 className="mr-2 h-4 w-4" />
                      Share Receipt
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            </div>
          )}
        </div>

        {/* loading state */}
        {isLoading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm">
            <div className="flex flex-col items-center space-y-4">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-white border-t-transparent"></div>
              <p className="text-lg font-medium text-white">
                Menunggu konfirmasi transaksi...
              </p>
            </div>
          </div>
        )}

        {/* Dialog Not Verified */}
        <Dialog
          open={showNotVerifiedDialog}
          onOpenChange={setShowNotVerifiedDialog}
        >
          <DialogContent className="max-w-md border-white/10 bg-background/60 shadow-[0_0_40px_hsla(var(--primary),0.1)] backdrop-blur-2xl">
            <DialogHeader>
              <DialogTitle className="text-foreground">
                Akun Belum Terverifikasi
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Akun Anda belum terverifikasi. Silakan{' '}
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary underline-offset-4 hover:underline"
                >
                  Hubungi Admin
                </a>{' '}
                untuk verifikasi akun dan login kembali.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                onClick={() => setShowNotVerifiedDialog(false)}
                variant="secondary"
              >
                Tutup
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>

      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent className="border-slate-700 bg-slate-900">
          <DialogHeader>
            <DialogTitle className="text-white">
              Konfirmasi Pilihan Anda
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Apakah Anda yakin memilih {selectedCandidate?.name}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmation(false)}
              className="border-slate-700 text-slate-200 hover:bg-slate-800"
            >
              Batal
            </Button>
            <Button onClick={confirmVote}>Konfirmasi Vote</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
