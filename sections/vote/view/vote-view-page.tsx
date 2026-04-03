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
  Vote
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
        <main className="flex-1 overflow-auto p-8">
          <div className="mx-auto max-w-6xl space-y-8">
            {/* Header Card Skeleton */}
            <Card>
              <CardHeader>
                <Skeleton className="mx-auto mb-2 h-8 w-1/2" />
                <Skeleton className="mx-auto h-4 w-3/4" />
              </CardHeader>
            </Card>

            {/* Candidates Section Skeleton */}
            <Card>
              <CardHeader>
                <Skeleton className="mb-2 h-6 w-1/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i} className="overflow-hidden">
                      <Skeleton className="h-48 w-full" />
                      <CardHeader>
                        <Skeleton className="mb-2 h-4 w-1/2" />
                        <Skeleton className="h-3 w-1/3" />
                      </CardHeader>
                      <CardFooter>
                        <Skeleton className="h-10 w-full rounded-md" />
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
        <main className="flex-1 overflow-auto p-8">
          <div className="mx-auto max-w-6xl">
            {/* header */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="text-center text-2xl font-bold">
                  {electionTitle}
                </CardTitle>
                <CardDescription className="text-center">
                  Cast your vote for the next leader
                </CardDescription>
              </CardHeader>
            </Card>
            {/* content */}
            <Card className="bg-yellow-100 dark:bg-yellow-900">
              <CardHeader>
                <CardTitle className="flex items-center font-bold text-yellow-800 dark:text-yellow-200">
                  <Info className="mr-2" />
                  Voting has not started yet!
                </CardTitle>
                <CardDescription className="dark:text-yellow-100">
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
        <main className="flex-1 overflow-auto p-8">
          <div className="mx-auto max-w-6xl">
            {/* header */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="text-center text-2xl font-bold">
                  {electionTitle}
                </CardTitle>
                <CardDescription className="text-center">
                  Cast your vote for the next leader
                </CardDescription>
              </CardHeader>
            </Card>
            {/* content */}
            <Card className="bg-green-100 dark:bg-green-900">
              <CardHeader>
                <CardTitle className="flex items-center font-bold text-green-800 dark:text-green-200">
                  <Info className="mr-2" />
                  Voting already finished!
                </CardTitle>
                <CardDescription className="dark:text-green-100">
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
        <main className="flex-1 overflow-auto p-8">
          <div className="mx-auto max-w-6xl">
            {/* header */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="text-center text-2xl font-bold">
                  {electionTitle}
                </CardTitle>
                <CardDescription className="text-center">
                  Cast your vote for the next leader
                </CardDescription>
              </CardHeader>
            </Card>
            {/* content */}
            <Card className="bg-green-100 dark:bg-green-900">
              <CardHeader>
                <CardTitle className="flex items-center font-bold text-green-800 dark:text-green-200">
                  <Vote className="mr-2" />
                  You have already voted!
                </CardTitle>
                <CardDescription className="dark:text-green-100">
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
      <main className="flex-1 overflow-auto p-8">
        <div className="mx-auto max-w-6xl">
          {!hasVoted && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="text-center text-2xl font-bold">
                  {electionTitle}
                </CardTitle>
                <CardDescription className="text-center">
                  The election is currently open! Cast your vote for the next
                  leader
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          {!hasVoted ? (
            <Card>
              <CardHeader>
                <CardTitle>Candidates</CardTitle>
                <CardDescription>
                  Select a candidate to cast your vote
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {isCandidatesLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <Card key={i} className="overflow-hidden">
                        <Skeleton className="h-48 w-full" />
                        <CardHeader>
                          <Skeleton className="mb-2 h-4 w-1/2" />
                          <Skeleton className="h-3 w-1/3" />
                        </CardHeader>
                        <CardFooter>
                          <Skeleton className="h-10 w-full rounded-md" />
                        </CardFooter>
                      </Card>
                    ))
                  ) : candidates.length === 0 ? (
                    <div className="col-span-full text-center text-gray-500 dark:text-gray-400">
                      There are no candidates registered yet..
                    </div>
                  ) : (
                    candidates.map((candidate) => (
                      <Card key={candidate.id} className="overflow-hidden">
                        <Image
                          src={candidate.image}
                          alt={candidate.name}
                          width={300}
                          height={400}
                          className="h-48 w-full object-cover"
                        />
                        <CardHeader>
                          <CardTitle>{candidate.name}</CardTitle>
                          <CardDescription>{candidate.party}</CardDescription>
                        </CardHeader>
                        <CardFooter>
                          <Button
                            className="w-full"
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
              <Card className="border-green-200 shadow-lg dark:border-green-800">
                <CardHeader className="rounded-t-lg border-b border-green-100 bg-green-50 text-center dark:border-green-800 dark:bg-green-900">
                  <div className="mx-auto mb-4 inline-flex rounded-full bg-green-100 p-3 dark:bg-green-800">
                    <CheckCircle className="h-12 w-12 text-green-600" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-green-700 dark:text-green-300">
                    Vote Successfully Cast!
                  </CardTitle>
                  <CardDescription className="text-green-600 dark:text-green-400">
                    Your vote has been securely recorded
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6 pt-6">
                  <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertTitle className="dark:text-green-300">
                      Thank you for participating
                    </AlertTitle>
                    <AlertDescription className="dark:text-green-400">
                      Your vote has been anonymously and securely recorded in
                      our system.
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-300">
                        Transaction ID
                      </h3>
                      <div className="mt-1 flex items-center">
                        <code className="flex-1 rounded bg-gray-100 px-2 py-1 font-mono text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-100">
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
                          className="ml-2"
                        >
                          <Copy className="h-4 w-4" />
                          <span className="sr-only">Copy Transaction ID</span>
                        </Button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-300">
                        Timestamp
                      </h3>
                      <p className="mt-1 text-sm text-gray-700 dark:text-gray-200">
                        {timestamp}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-300">
                        Election
                      </h3>
                      <p className="mt-1 text-sm text-gray-700 dark:text-gray-200">
                        {electionTitle}
                      </p>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex flex-col space-y-3">
                  <div className="grid w-full grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      className="w-full"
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
                      className="w-full"
                      onClick={() => {
                        const url = `https://sepolia.etherscan.io/tx/${transactionId}`;
                        navigator.clipboard.writeText(url);
                        toast({
                          title: 'Share Link Generated',
                          description:
                            'A link to verify your participation has been copied to clipboard.'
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

          <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Your Vote</DialogTitle>
                <DialogDescription>
                  Are you sure you want to vote for {selectedCandidate?.name}?
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowConfirmation(false)}
                >
                  Cancel
                </Button>
                <Button onClick={confirmVote}>Confirm Vote</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* loading state */}
        {isLoading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="flex flex-col items-center space-y-4">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-white border-t-transparent"></div>
              <p className="text-lg text-white">
                Waiting for transaction confirmation...
              </p>
            </div>
          </div>
        )}

        {/* Dialog Not Verified */}
        <Dialog
          open={showNotVerifiedDialog}
          onOpenChange={setShowNotVerifiedDialog}
        >
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Account Not Verified</DialogTitle>
              <DialogDescription>
                Your account is not verified. Please{' '}
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary underline-offset-4 hover:underline"
                >
                  Contact Admin
                </a>{' '}
                to verify your account and re-login to continue.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                onClick={() => setShowNotVerifiedDialog(false)}
                variant="secondary"
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </PageContainer>
  );
}
