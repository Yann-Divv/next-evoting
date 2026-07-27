'use client';

import { useState, useEffect, useCallback, memo } from 'react';
import Image from 'next/image';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';
import { Plus, Pencil, Trash2, UserRound } from 'lucide-react';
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

// ─── Shared Dialog Form Fields ───────────────────────────────────────────────
const CandidateFormFields = memo(
  ({
    data,
    onChange,
    onFileChange
  }: {
    data: Candidate;
    onChange: (updated: Candidate) => void;
    onFileChange: (file: File) => void;
  }) => {
    return (
      <div className="grid gap-4 py-2">
        <div className="space-y-2">
          <Label htmlFor="candidate-name" className="text-foreground/80">
            Candidate Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="candidate-name"
            placeholder="e.g. Budi Santoso"
            value={data.name}
            onChange={(e) => onChange({ ...data, name: e.target.value })}
            className="border-white/10 bg-background/50 transition-all focus:border-primary focus:ring-primary/50"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="candidate-party" className="text-foreground/80">
            Party <span className="text-red-500">*</span>
          </Label>
          <Input
            id="candidate-party"
            placeholder="e.g. Partai Maju"
            value={data.party}
            onChange={(e) => onChange({ ...data, party: e.target.value })}
            className="border-white/10 bg-background/50 transition-all focus:border-primary focus:ring-primary/50"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="candidate-photo" className="text-foreground/80">
            Profile Photo <span className="text-red-500">*</span>
          </Label>
          <Input
            id="candidate-photo"
            type="file"
            accept=".jpg, .jpeg, .png"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onFileChange(file);
                // We don't update data.image with e.target.value because it's a fakepath
                // The actual image update happens on the server after upload
              }
            }}
            className="border-white/10 bg-background/50 transition-all file:mr-4 file:rounded-md file:border-0 file:bg-primary/20 file:px-2 file:text-primary file:hover:bg-primary/30 focus:border-primary focus:ring-primary/50"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="candidate-bio" className="text-foreground/80">
            Description <span className="text-red-500">*</span>
          </Label>
          <Textarea
            id="candidate-bio"
            placeholder="Short candidate description..."
            value={data.bio}
            onChange={(e) => onChange({ ...data, bio: e.target.value })}
            rows={3}
            className="border-white/10 bg-background/50 transition-all focus:border-primary focus:ring-primary/50"
          />
        </div>
      </div>
    );
  }
);
CandidateFormFields.displayName = 'CandidateFormFields';

// ─── Candidate Card Component ────────────────────────────────────────────────
const CandidateCard = memo(
  ({
    candidate,
    onEdit,
    onDelete
  }: {
    candidate: Candidate;
    onEdit: (candidate: Candidate) => void;
    onDelete: (candidate: Candidate) => void;
  }) => {
    return (
      <div className="group relative flex flex-col items-center overflow-hidden rounded-2xl border border-border/20 bg-background/40 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_0_30px_rgba(var(--primary),0.15)]">
        {/* Glow blob behind photo */}
        <div className="pointer-events-none absolute left-1/2 top-4 h-24 w-24 -translate-x-1/2 rounded-full bg-primary/20 opacity-0 blur-2xl transition-opacity group-hover:opacity-60" />

        {/* Top accent bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-primary/60 via-cyan-400/60 to-blue-500/60" />

        {/* Photo */}
        <div className="relative mt-6 h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-border/20 transition-all duration-300 group-hover:border-primary/50 group-hover:shadow-[0_0_16px_rgba(var(--primary),0.5)]">
          {candidate.image ? (
            <Image
              src={candidate.image}
              alt={candidate.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-primary/10">
              <UserRound className="h-10 w-10 text-primary/50" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="w-full flex-1 px-4 pb-2 pt-3 text-center">
          <h3 className="truncate text-base font-bold text-foreground transition-colors group-hover:text-primary">
            {candidate.name}
          </h3>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {candidate.party}
          </p>
          {candidate.bio && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground/70">
              {candidate.bio}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-2 flex w-full gap-3 border-t border-border/10 p-3">
          <Button
            variant="outline"
            className="group/btn flex-1 border-primary/20 bg-primary/10 text-primary shadow-[0_0_10px_rgba(var(--primary),0.05)] transition-all hover:border-primary/40 hover:bg-primary/20"
            onClick={() => onEdit(candidate)}
          >
            <Pencil className="mr-2 h-4 w-4" />
            Manage
          </Button>
          <Button
            variant="outline"
            className="shrink-0 border-red-500/20 bg-red-500/5 text-red-500 shadow-[0_0_10px_rgba(239,68,68,0.05)] transition-all hover:border-red-500/50 hover:bg-red-500/20 hover:text-red-400"
            onClick={() => onDelete(candidate)}
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Delete</span>
          </Button>
        </div>
      </div>
    );
  }
);
CandidateCard.displayName = 'CandidateCard';

const BREADCRUMB_ITEMS = [
  { title: 'Dashboard', link: '/admin' },
  { title: 'Candidates Management', link: '/admin/candidates' }
];

export default function CandidatesManagementPage() {
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(
    null
  );
  const [deletingCandidate, setDeletingCandidate] = useState<Candidate | null>(
    null
  );
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [newCandidate, setNewCandidate] = useState<Candidate>({
    id: Date.now(),
    name: '',
    party: '',
    image: '',
    bio: '',
    votes: 0
  });

  const resetForm = useCallback(() => {
    setNewCandidate({
      id: Date.now(),
      name: '',
      party: '',
      image: '',
      bio: '',
      votes: 0
    });
    setSelectedFile(null);
  }, []);

  const fetchCandidates = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/candidates');
      const data = await res.json();
      setCandidates(data);
    } catch (error) {
      console.error('Failed to fetch candidates', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  const handleSaveCandidate = useCallback(async () => {
    if (
      !editingCandidate?.name ||
      !editingCandidate?.party ||
      !editingCandidate?.bio
    ) {
      toast({
        title: 'Validation Error',
        description: 'Name, Party, and Bio fields are required.',
        variant: 'destructive'
      });
      return;
    }
    const formData = new FormData();
    formData.append('name', editingCandidate.name);
    formData.append('party', editingCandidate.party);
    formData.append('bio', editingCandidate.bio);
    if (selectedFile) formData.append('image', selectedFile);

    try {
      const res = await fetch(`/api/candidates/${editingCandidate.id}`, {
        method: 'PUT',
        body: formData
      });
      if (res.ok) {
        toast({
          title: 'Candidate Updated',
          description: `${editingCandidate.name}'s information has been updated.`
        });
        await fetchCandidates();
        setIsEditDialogOpen(false);
        setEditingCandidate(null);
        setSelectedFile(null);
      } else {
        let message = 'Failed to update candidate. Please try again.';
        try {
          const data = await res.json();
          message = data?.error || data?.message || message;
        } catch {}
        toast({
          title: 'Update Failed',
          description: message,
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Something went wrong.',
        variant: 'destructive'
      });
    }
  }, [editingCandidate, selectedFile, fetchCandidates]);

  const handleDeleteCandidate = useCallback(
    async (id: number) => {
      const res = await fetch(`/api/candidates/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'Candidate Deleted' });
        fetchCandidates();
      }
    },
    [fetchCandidates]
  );

  const handleAddCandidate = useCallback(async () => {
    if (!newCandidate.name || !newCandidate.party || !newCandidate.bio) {
      toast({
        title: 'Validation Error',
        description: 'Name, Party, and Bio fields are required.',
        variant: 'destructive'
      });
      return;
    }
    if (!selectedFile) {
      toast({
        title: 'Validation Error',
        description: 'Image is required.',
        variant: 'destructive'
      });
      return;
    }
    const formData = new FormData();
    formData.append('name', newCandidate.name);
    formData.append('party', newCandidate.party);
    formData.append('bio', newCandidate.bio);
    formData.append('image', selectedFile);

    try {
      const res = await fetch('/api/candidates', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        setIsAddDialogOpen(false);
        toast({
          title: 'Candidate Added',
          description: 'New candidate has been successfully added.'
        });
        resetForm();
        fetchCandidates();
      } else {
        let message = 'Failed to add candidate.';
        try {
          const data = await res.json();
          message = data?.error || data?.message || message;
        } catch {}
        toast({ title: 'Error', description: message, variant: 'destructive' });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Something went wrong.',
        variant: 'destructive'
      });
    }
  }, [newCandidate, selectedFile, fetchCandidates, resetForm]);

  const handleEditClick = useCallback((candidate: Candidate) => {
    setEditingCandidate(candidate);
    setIsEditDialogOpen(true);
  }, []);

  const handleDeleteClick = useCallback((candidate: Candidate) => {
    setDeletingCandidate(candidate);
    setIsDeleteDialogOpen(true);
  }, []);

  return (
    <PageContainer scrollable={true}>
      <div className="space-y-6">
        <Breadcrumbs items={BREADCRUMB_ITEMS} />

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-3xl font-extrabold text-transparent drop-shadow-sm">
              Candidates Management
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isLoading
                ? 'Loading...'
                : `${candidates.length} candidate${
                    candidates.length !== 1 ? 's' : ''
                  } registered`}
            </p>
          </div>
          <Button
            variant="outline"
            className="gap-2 border-primary/30 bg-background/40 font-medium text-primary shadow-[0_0_15px_rgba(var(--primary),0.1)] backdrop-blur-md transition-all hover:border-primary/50 hover:bg-primary/20"
            onClick={() => setIsAddDialogOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Add Candidate
          </Button>
        </div>

        {/* ── Candidate Grid ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-3 rounded-2xl border border-border/20 bg-background/40 p-5 backdrop-blur-xl"
              >
                <Skeleton className="h-24 w-24 rounded-full bg-primary/10" />
                <Skeleton className="h-5 w-32 bg-primary/10" />
                <Skeleton className="h-4 w-24 bg-primary/10" />
                <Skeleton className="mt-2 h-10 w-full rounded-xl bg-primary/10" />
              </div>
            ))
          ) : candidates.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/40 bg-background/20 py-16 text-center backdrop-blur-sm">
              <UserRound className="mb-4 h-14 w-14 text-muted-foreground/30" />
              <h3 className="text-lg font-semibold text-foreground/70">
                No Candidates Yet
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Click &quot;Add Candidate&quot; to register the first candidate.
              </p>
            </div>
          ) : (
            candidates.map((candidate) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                onEdit={handleEditClick}
                onDelete={handleDeleteClick}
              />
            ))
          )}
        </div>

        {/* ── Add Dialog ──────────────────────────────────────────────────── */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-md border-white/10 bg-background/60 shadow-[0_0_40px_rgba(var(--primary),0.1)] backdrop-blur-md">
            <DialogHeader>
              <DialogTitle className="bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-xl font-bold text-transparent">
                Add New Candidate
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Fill out the form to register a new candidate.
              </DialogDescription>
            </DialogHeader>
            <CandidateFormFields
              data={newCandidate}
              onChange={setNewCandidate}
              onFileChange={setSelectedFile}
            />
            <DialogFooter className="gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  resetForm();
                  setIsAddDialogOpen(false);
                }}
                className="border-white/10 bg-transparent hover:bg-white/5"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddCandidate}
                className="bg-primary/80 text-primary-foreground shadow-[0_0_15px_rgba(var(--primary),0.5)] hover:bg-primary"
              >
                Add Candidate
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ── Edit Dialog ─────────────────────────────────────────────────── */}
        {editingCandidate && (
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="max-w-md border-white/10 bg-background/60 shadow-[0_0_40px_rgba(var(--primary),0.1)] backdrop-blur-md">
              <DialogHeader>
                <DialogTitle className="bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-xl font-bold text-transparent">
                  Edit Candidate
                </DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  Update information for{' '}
                  <strong className="text-foreground">
                    {editingCandidate.name}
                  </strong>
                  .
                </DialogDescription>
              </DialogHeader>
              <CandidateFormFields
                data={editingCandidate}
                onChange={setEditingCandidate}
                onFileChange={setSelectedFile}
              />
              <DialogFooter className="gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setSelectedFile(null);
                  }}
                  className="border-white/10 bg-transparent hover:bg-white/5"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveCandidate}
                  className="bg-primary/80 text-primary-foreground shadow-[0_0_15px_rgba(var(--primary),0.5)] hover:bg-primary"
                >
                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* ── Delete Dialog ───────────────────────────────────────────────── */}
        <Dialog
          open={isDeleteDialogOpen && deletingCandidate !== null}
          onOpenChange={(open) => {
            setIsDeleteDialogOpen(open);
            if (!open) setDeletingCandidate(null);
          }}
        >
          <DialogContent className="max-w-md border-red-500/30 bg-background/60 shadow-[0_0_40px_rgba(239,68,68,0.15)] backdrop-blur-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">
                Confirm Delete
              </DialogTitle>
              <DialogDescription className="text-foreground/80">
                Are you sure you want to remove{' '}
                <strong className="text-white">
                  {deletingCandidate?.name}
                </strong>
                ? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            {/* Candidate Preview inside Delete Dialog */}
            {deletingCandidate && (
              <div className="my-2 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-red-500/30">
                  {deletingCandidate.image && (
                    <Image
                      src={deletingCandidate.image}
                      alt={deletingCandidate.name}
                      fill
                      className="object-cover"
                    />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {deletingCandidate.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {deletingCandidate.party}
                  </p>
                </div>
              </div>
            )}
            <DialogFooter className="mt-2 gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsDeleteDialogOpen(false);
                  setDeletingCandidate(null);
                }}
                className="border-white/10 bg-transparent hover:bg-white/5"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (deletingCandidate) {
                    handleDeleteCandidate(deletingCandidate.id);
                    setIsDeleteDialogOpen(false);
                    setDeletingCandidate(null);
                  }
                }}
                className="bg-red-600 shadow-[0_0_15px_rgba(239,68,68,0.5)] hover:bg-red-500"
              >
                Delete Candidate
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PageContainer>
  );
}
