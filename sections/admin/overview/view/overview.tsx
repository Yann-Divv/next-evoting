'use client';

import { useEffect, useState } from 'react';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import Link from 'next/link';
import {
  BarChart,
  HelpCircle,
  Home,
  Settings,
  Users,
  Vote,
  Activity,
  PieChart,
  List,
  Copy,
  UserRoundX,
  ArrowUpRight,
  Database
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { Progress } from '@/components/ui/progress';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { getTotalVotesCast } from '@/utils/getContract';
import { toast } from '@/components/ui/use-toast';
import { ethers } from 'ethers';

export default function OverViewPage() {
  const [voterCount, setVoterCount] = useState<number | null>(null);
  const [votesCast, setVotesCast] = useState<number | null>(null);
  const [unverifiedCount, setUnverifiedCount] = useState<number | null>(null);
  const [participationRate, setParticipationRate] = useState<number | null>(
    null
  );
  const [electionStatus, setElectionStatus] = useState<
    'Active' | 'Inactive' | null
  >(null);
  const [electionSchedule, setElectionSchedule] = useState<{
    from: Date;
    to: Date;
  } | null>(null);
  const [currentBlock, setCurrentBlock] = useState<number | null>(null);
  const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ?? '';
  const [copied, setCopied] = useState(false);

  // Breadcrumbs data
  const breadcrumbItems = [
    { title: 'Dashboard', link: '/admin' },
    { title: 'Admin', link: 'admin' }
  ];

  // handle copy
  const handleCopy = () => {
    if (!contractAddress) return;
    navigator.clipboard.writeText(contractAddress);
    setCopied(true);

    toast({
      title: 'Copied',
      description: 'Smart contract address copied to clipboard'
    });

    setTimeout(() => setCopied(false), 2000);
  };

  const shortenAddress = (addr: string) =>
    addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : 'N/A';

  // Calculate voter participation rate
  const calculateParticipationRate = (votes: number, voters: number) => {
    if (voters === 0) return 0;
    return Math.round((votes / voters) * 100);
  };

  // Update participation rate when votesCast or voterCount changes
  useEffect(() => {
    if (votesCast !== null && voterCount !== null) {
      const rate = calculateParticipationRate(votesCast, voterCount);
      setParticipationRate(rate);
    }
  }, [votesCast, voterCount]);

  // Fetching data voters
  useEffect(() => {
    const fetchVoters = async () => {
      try {
        const res = await fetch('/api/dashboard/voters');
        const data = await res.json();
        setVoterCount(data.count);
      } catch (error) {
        console.error('Failed to fetch voters:', error);
      }
    };

    fetchVoters();
  }, []);

  // Fetching total data vote cast
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/dashboard/voters');
        const data = await res.json();
        setVoterCount(data.count);

        const votes = await getTotalVotesCast();
        setVotesCast(votes);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      }
    };

    fetchData();
  }, []);

  // Fetching schedule
  useEffect(() => {
    const fetchElectionSchedule = async () => {
      try {
        const res = await fetch('/api/election/settings');
        if (res.ok) {
          const data = await res.json();
          if (data?.schedule?.from && data?.schedule?.to) {
            const from = new Date(data.schedule.from);
            const to = new Date(data.schedule.to);
            const now = new Date();
            setElectionSchedule({ from, to });
            if (now >= from && now <= to) {
              setElectionStatus('Active');
            } else {
              setElectionStatus('Inactive');
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch election settings', err);
      }
    };

    fetchElectionSchedule();
  }, []);

  // Fetching unverified users count
  useEffect(() => {
    const fetchUnverifiedUsers = async () => {
      try {
        const res = await fetch('/api/dashboard/unverified-users');
        if (res.ok) {
          const data = await res.json();
          setUnverifiedCount(data.count);
        } else {
          console.error('Failed to fetch unverified users count');
        }
      } catch (error) {
        console.error('Failed to fetch unverified users:', error);
        setUnverifiedCount(0); // Set to 0 if there's an error
      }
    };

    fetchUnverifiedUsers();
  }, []);

  // Real-time block number monitoring
  useEffect(() => {
    let provider: ethers.JsonRpcProvider | null = null;

    const setupBlockListener = async () => {
      try {
        // Using JsonRpcProvider for background polling without Metamask prompt
        provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');

        // Get initial block
        const blockNumber = await provider.getBlockNumber();
        setCurrentBlock(blockNumber);

        // Listen for new blocks
        provider.on('block', (blockNumber) => {
          setCurrentBlock(blockNumber);
        });
      } catch (error) {
        console.error(
          'Failed to connect to blockchain for block monitoring:',
          error
        );
      }
    };

    setupBlockListener();

    return () => {
      if (provider) {
        provider.removeAllListeners('block');
      }
    };
  }, []);

  return (
    <PageContainer scrollable={true}>
      <div className="space-y-8 p-4 pt-6 md:p-8">
        <Breadcrumbs items={breadcrumbItems} />

        {/* Header Section */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text pb-2 text-4xl font-extrabold text-transparent drop-shadow-sm">
              ADMIN DASHBOARD
            </h1>
            <p className="text-muted-foreground">
              Monitor, manage, and verify the entire election process in
              real-time.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              variant="outline"
              className="border-primary/30 bg-background/40 shadow-[0_0_15px_rgba(var(--primary),0.1)] backdrop-blur-md transition-all hover:border-primary/50 hover:bg-primary/20"
            >
              <Link href="/admin/candidates">
                <Users className="mr-2 h-4 w-4 text-primary" />
                Manage Candidates
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-green-500/30 bg-background/40 shadow-[0_0_15px_rgba(34,197,94,0.1)] backdrop-blur-md transition-all hover:border-green-500/50 hover:bg-green-500/20"
            >
              <Link href="/admin/users">
                <UserRoundX className="mr-2 h-4 w-4 text-green-400" />
                Verify Voters
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-purple-500/30 bg-background/40 shadow-[0_0_15px_rgba(168,85,247,0.1)] backdrop-blur-md transition-all hover:border-purple-500/50 hover:bg-purple-500/20"
            >
              <Link href="/admin/election">
                <Settings className="mr-2 h-4 w-4 text-purple-400" />
                Election Settings
              </Link>
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Total Voters */}
          <Card className="group border-border/20 bg-background/40 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(var(--primary),0.15)]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-foreground">
                Total Voters
              </CardTitle>
              <Users className="h-5 w-5 text-primary drop-shadow-[0_0_8px_rgba(var(--primary),0.8)] transition-transform group-hover:scale-110" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {voterCount !== null ? voterCount : '...'}
              </div>
            </CardContent>
          </Card>

          {/* Votes Cast */}
          <Card className="group border-border/20 bg-background/40 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(34,197,94,0.15)]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-foreground">
                Votes Cast
              </CardTitle>
              <Vote className="h-5 w-5 text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.8)] transition-transform group-hover:scale-110" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {votesCast !== null ? votesCast.toLocaleString() : '...'}
              </div>
            </CardContent>
          </Card>

          {/* Blockchain Block Number */}
          <Card className="group border-border/20 bg-background/40 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(255,0,0,0.15)]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-foreground">
                Current Block
              </CardTitle>
              <Database className="h-5 w-5 text-red-400 drop-shadow-[0_0_8px_rgba(255,0,0,0.8)] transition-transform group-hover:scale-110" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <div className="text-xl font-bold text-foreground">
                  {currentBlock !== null ? `Block-${currentBlock}` : '...'}
                </div>
                <div className="h-2 w-2 animate-pulse rounded-full bg-blue-400" />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Real-time</p>
            </CardContent>
          </Card>

          {/* Election Status */}
          <Card className="group border-border/20 bg-background/40 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(168,85,247,0.15)]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-foreground">
                Election Status
              </CardTitle>
              <Activity className="h-5 w-5 text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.8)] transition-transform group-hover:scale-110" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {electionStatus ?? 'Loading...'}
              </div>
              {electionSchedule ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  {electionSchedule.from.toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short'
                  })}{' '}
                  -{' '}
                  {electionSchedule.to.toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </p>
              ) : (
                <p className="mt-1 text-xs text-muted-foreground">...</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Wide Cards Row */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {/* Status Smart Contract */}
          <Card className="group relative overflow-hidden border-border/20 bg-background/40 backdrop-blur-xl transition-all duration-300 hover:shadow-[0_0_25px_rgba(250,204,21,0.15)]">
            <div className="pointer-events-none absolute right-0 top-0 rounded-bl-full bg-yellow-500/5 p-16 transition-transform group-hover:scale-110" />
            <CardHeader className="relative z-10 flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-foreground">
                Smart Contract Status
              </CardTitle>
              <div className="rounded-full border border-yellow-500/20 bg-yellow-500/10 p-2 shadow-[0_0_10px_rgba(250,204,21,0.2)]">
                <PieChart className="h-5 w-5 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="mb-2 flex items-center gap-2">
                <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.8)]" />
                <div className="text-2xl font-bold text-foreground">
                  Running on Ethereum
                </div>
              </div>
              <div className="mt-3 flex w-fit items-center gap-2 rounded-lg border border-border/30 bg-background/50 p-2">
                <code className="px-2 font-mono text-sm text-muted-foreground">
                  {contractAddress ? shortenAddress(contractAddress) : 'N/A'}
                </code>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleCopy}
                  className="h-7 w-7 text-muted-foreground transition-colors hover:bg-yellow-400/10 hover:text-yellow-400"
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Voter Participation */}
          <Card className="group relative overflow-hidden border-border/20 bg-background/40 backdrop-blur-xl transition-all duration-300 hover:shadow-[0_0_25px_rgba(59,130,246,0.15)]">
            <div className="pointer-events-none absolute right-0 top-0 rounded-bl-full bg-blue-500/5 p-16 transition-transform group-hover:scale-110" />
            <CardHeader className="relative z-10 flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-foreground">
                Voter Participation Rate
              </CardTitle>
              <div className="rounded-full border border-blue-500/20 bg-blue-500/10 p-2 shadow-[0_0_10px_rgba(59,130,246,0.2)]">
                <ArrowUpRight className="h-5 w-5 text-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="mb-4 text-4xl font-bold text-foreground">
                {participationRate !== null ? `${participationRate}%` : '...'}
              </div>
              {votesCast !== null && voterCount !== null ? (
                <div className="space-y-2">
                  <div className="h-3 w-full overflow-hidden rounded-full border border-white/5 bg-slate-800/50">
                    <div
                      className="relative h-full bg-gradient-to-r from-blue-600 to-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.6)]"
                      style={{
                        width: `${participationRate || 0}%`,
                        transition: 'width 1s ease-in-out'
                      }}
                    >
                      <div className="absolute inset-0 animate-pulse bg-white/20" />
                    </div>
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <span>{votesCast.toLocaleString()} voted</span>
                    <span>{voterCount.toLocaleString()} total</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Calculating...</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
