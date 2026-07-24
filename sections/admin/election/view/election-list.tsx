'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Trash2,
  Settings,
  Calendar,
  Activity,
  Loader2
} from 'lucide-react';
import PageContainer from '@/components/layout/page-container';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';

type ElectionRow = {
  id: string;
  name: string;
  isElectionActive: boolean;
  scheduleFrom: string | null;
  scheduleTo: string | null;
};

export default function ElectionListPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [elections, setElections] = useState<ElectionRow[]>([]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState<ElectionRow | null>(null);

  const breadcrumbItems = [
    { title: 'Dashboard', link: '/admin' },
    { title: 'Election', link: '/admin/election' }
  ];

  const fetchElections = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/elections');
      if (!res.ok) throw new Error('Failed to fetch elections');
      const data = await res.json();
      setElections(data ?? []);
    } catch (error) {
      toast({
        title: 'Gagal memuat daftar election',
        description:
          error instanceof Error ? error.message : 'Terjadi kesalahan',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchElections();
  }, []);

  const handleAddElection = async () => {
    const name = newName.trim();
    if (!name) {
      toast({
        title: 'Validasi',
        description: 'Nama Election wajib diisi.',
        variant: 'destructive'
      });
      return;
    }

    try {
      const res = await fetch('/api/elections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      if (!res.ok) {
        let message = 'Gagal menambahkan election.';
        try {
          const data = await res.json();
          message = data?.error || data?.message || message;
        } catch {}
        throw new Error(message);
      }
      setIsAddOpen(false);
      setNewName('');
      await fetchElections();
      toast({
        title: 'Berhasil',
        description: 'Election berhasil ditambahkan.'
      });
    } catch (error) {
      toast({
        title: 'Gagal menambahkan election',
        description:
          error instanceof Error ? error.message : 'Terjadi kesalahan',
        variant: 'destructive'
      });
    }
  };

  const handleDeleteElection = async () => {
    if (!deleting) return;
    try {
      const res = await fetch(`/api/elections/${deleting.id}`, {
        method: 'DELETE'
      });
      if (!res.ok) {
        let message = 'Gagal menghapus election.';
        try {
          const data = await res.json();
          message = data?.error || data?.message || message;
        } catch {}
        throw new Error(message);
      }
      setIsDeleteOpen(false);
      setDeleting(null);
      await fetchElections();
      toast({ title: 'Berhasil', description: 'Election berhasil dihapus.' });
    } catch (error) {
      toast({
        title: 'Gagal menghapus election',
        description:
          error instanceof Error ? error.message : 'Terjadi kesalahan',
        variant: 'destructive'
      });
    }
  };

  return (
    <PageContainer scrollable={true}>
      <div className="space-y-6">
        <Breadcrumbs items={breadcrumbItems} />

        {/* Header Section */}
        <div className="flex flex-col justify-between gap-4 pb-4 md:flex-row md:items-center">
          <div>
            <h1 className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-3xl font-extrabold text-transparent drop-shadow-sm">
              Election Management
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Create and manage voting events, candidates, and schedules.
            </p>
          </div>
          <div className="flex justify-end">
            <Button
              variant="outline"
              className="ml-auto border-primary/30 bg-background/40 font-medium text-primary shadow-[0_0_15px_rgba(var(--primary),0.1)] backdrop-blur-md transition-all hover:border-primary/50 hover:bg-primary/20"
              onClick={() => setIsAddOpen(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Election
            </Button>
          </div>
        </div>

        {/* Election Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <Card
                key={idx}
                className="overflow-hidden border-border/20 bg-background/40 backdrop-blur-xl"
              >
                <CardHeader className="space-y-2">
                  <Skeleton className="h-6 w-3/4 bg-primary/10" />
                  <Skeleton className="h-4 w-1/2 bg-primary/10" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="mb-2 h-4 w-full bg-primary/10" />
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                  <Skeleton className="h-8 w-8 rounded-md bg-primary/10" />
                  <Skeleton className="h-8 w-8 rounded-md bg-primary/10" />
                </CardFooter>
              </Card>
            ))
          ) : elections.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center rounded-xl border border-dashed border-border/50 bg-background/20 py-12 text-center backdrop-blur-sm">
              <Activity className="mb-4 h-12 w-12 text-muted-foreground/50" />
              <h3 className="text-lg font-medium text-foreground/80">
                No Elections Found
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Click the Add Election button to create your first election
                event.
              </p>
            </div>
          ) : (
            elections.map((e) => (
              <Card
                key={e.id}
                className="group relative flex h-full flex-col overflow-hidden border-border/20 bg-background/40 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_25px_rgba(var(--primary),0.15)]"
              >
                {/* Status Indicator Glow Background */}
                <div
                  className={`pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full opacity-20 blur-3xl transition-opacity group-hover:opacity-40 ${
                    e.isElectionActive ? 'bg-green-500' : 'bg-slate-500'
                  }`}
                />

                <CardHeader className="relative z-10 pb-4">
                  <div className="flex items-start justify-between gap-4">
                    <CardTitle className="line-clamp-2 text-xl font-bold leading-tight text-foreground">
                      {e.name}
                    </CardTitle>
                    {/* Status Badge */}
                    <div
                      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur-md transition-colors ${
                        e.isElectionActive
                          ? 'border-green-500/30 bg-green-500/10 text-green-400 shadow-[0_0_10px_rgba(34,197,94,0.2)]'
                          : 'border-slate-500/30 bg-slate-500/10 text-slate-400'
                      }`}
                    >
                      <div
                        className={`h-1.5 w-1.5 rounded-full ${
                          e.isElectionActive
                            ? 'animate-pulse bg-green-400'
                            : 'bg-slate-400'
                        }`}
                      />
                      {e.isElectionActive ? 'Active' : 'Inactive'}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="relative z-10 flex-1">
                  <div className="mt-2 flex items-center text-sm text-muted-foreground">
                    <Calendar className="mr-2 h-4 w-4 shrink-0 text-primary/70" />
                    <span className="truncate">
                      {e.scheduleFrom && e.scheduleTo
                        ? `${new Date(
                            e.scheduleFrom
                          ).toLocaleDateString()} - ${new Date(
                            e.scheduleTo
                          ).toLocaleDateString()}`
                        : 'Schedule not set'}
                    </span>
                  </div>
                </CardContent>

                <CardFooter className="relative z-10 mt-auto flex justify-between gap-3 border-t border-border/10 pt-4">
                  <Button
                    asChild
                    variant="outline"
                    className="group/btn flex-1 border-primary/20 bg-primary/10 text-primary shadow-[0_0_10px_rgba(var(--primary),0.05)] transition-all hover:border-primary/40 hover:bg-primary/20"
                  >
                    <Link href={`/admin/election/${e.id}`}>
                      <Settings className="mr-2 h-4 w-4 transition-transform group-hover/btn:rotate-90" />
                      Manage
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    className="shrink-0 border-red-500/20 bg-red-500/5 text-red-500 shadow-[0_0_10px_rgba(239,68,68,0.05)] transition-all hover:border-red-500/50 hover:bg-red-500/20 hover:text-red-400"
                    onClick={() => {
                      setDeleting(e);
                      setIsDeleteOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete</span>
                  </Button>
                </CardFooter>
              </Card>
            ))
          )}
        </div>

        {/* Add Dialog */}
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogContent className="max-w-md border-white/10 bg-background/60 shadow-[0_0_40px_rgba(var(--primary),0.1)] backdrop-blur-2xl">
            <DialogHeader>
              <DialogTitle className="bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-xl font-bold text-transparent">
                Create Election
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Enter the name for the new election event.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Input
                  placeholder="Election Name (e.g., PresBEM 2026)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="border-white/10 bg-background/50 shadow-inner transition-all focus:border-primary focus:ring-primary/50"
                  autoFocus
                />
              </div>
            </div>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => {
                  setNewName('');
                  setIsAddOpen(false);
                }}
                className="border-white/10 bg-transparent hover:bg-white/5"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddElection}
                className="bg-primary/80 shadow-[0_0_15px_rgba(var(--primary),0.5)] hover:bg-primary"
              >
                Create Election
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Dialog */}
        <Dialog
          open={isDeleteOpen && deleting !== null}
          onOpenChange={(open) => {
            setIsDeleteOpen(open);
            if (!open) setDeleting(null);
          }}
        >
          <DialogContent className="max-w-md border-red-500/30 bg-background/60 shadow-[0_0_40px_rgba(239,68,68,0.15)] backdrop-blur-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">
                Confirm Deletion
              </DialogTitle>
              <DialogDescription className="text-foreground/80">
                Are you sure you want to delete{' '}
                <strong className="text-white">{deleting?.name}</strong>? All
                associated candidates and data will be removed.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-4 gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => {
                  setIsDeleteOpen(false);
                  setDeleting(null);
                }}
                className="border-white/10 bg-transparent hover:bg-white/5"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteElection}
                className="bg-red-600 shadow-[0_0_15px_rgba(239,68,68,0.5)] hover:bg-red-500"
              >
                Delete Election
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PageContainer>
  );
}
