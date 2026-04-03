'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Trash2 } from 'lucide-react';
import PageContainer from '@/components/layout/page-container';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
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
      <div className="space-y-4">
        <Breadcrumbs items={breadcrumbItems} />
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Daftar Election
            </h1>
            <p className="text-sm text-muted-foreground">
              Tambahkan election baru lalu klik nama election untuk mengatur
              kandidat dan jadwal.
            </p>
          </div>
          <Button variant="outline" onClick={() => setIsAddOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Election
          </Button>
        </div>

        <Card>
          <CardHeader />
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Election</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[120px]">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <TableRow key={idx}>
                      <TableCell>
                        <Skeleton className="h-4 w-48" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-8 w-20" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : elections.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="py-6 text-center text-muted-foreground"
                    >
                      Belum ada election. Klik Add Election untuk membuat.
                    </TableCell>
                  </TableRow>
                ) : (
                  elections.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell className="font-medium">
                        <Link
                          href={`/admin/election/${e.id}`}
                          className="hover:underline"
                        >
                          {e.name}
                        </Link>
                      </TableCell>
                      <TableCell>
                        {e.isElectionActive ? 'Berjalan' : 'Tidak'}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            setDeleting(e);
                            setIsDeleteOpen(true);
                          }}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Hapus
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Election</DialogTitle>
              <DialogDescription>
                Masukkan nama election yang ingin dibuat.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <Input
                placeholder="Nama Election"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setNewName('');
                  setIsAddOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleAddElection}>Add</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog
          open={isDeleteOpen && deleting !== null}
          onOpenChange={(open) => {
            setIsDeleteOpen(open);
            if (!open) setDeleting(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Hapus Election</DialogTitle>
              <DialogDescription>
                Apakah kamu yakin ingin menghapus{' '}
                <strong>{deleting?.name}</strong>?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsDeleteOpen(false);
                  setDeleting(null);
                }}
              >
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDeleteElection}>
                Hapus
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PageContainer>
  );
}
