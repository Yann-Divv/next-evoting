'use client';

import * as React from 'react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CheckCircle2,
  ChevronRight,
  Users,
  CalendarClock,
  Rocket,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Clock,
  CalendarRange
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { toast } from '@/components/ui/use-toast';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { DateTimePicker } from '../date-picker';
import PageContainer from '@/components/layout/page-container';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction
} from '@/components/ui/alert-dialog';
import { Breadcrumbs } from '@/components/breadcrumbs';

const FormSchema = z.object({
  isElectionActive: z.boolean(),
  contractAddress: z
    .string()
    .min(42, 'Invalid contract address')
    .max(42, 'Invalid contract address')
    .optional()
    .or(z.literal('')),
  schedule: z
    .object({
      from: z.date({ required_error: 'Start date is required' }),
      to: z.date({ required_error: 'End date is required' })
    })
    .refine((data) => data.to > data.from, {
      message: 'End date must be after start date',
      path: ['to']
    })
});

type ElectionFormValues = z.infer<typeof FormSchema>;

type Candidate = {
  id: number;
  name: string;
  party: string;
  image: string;
  bio: string;
};

const steps = [
  { id: 0, label: 'Candidates', icon: Users },
  { id: 1, label: 'Schedule', icon: CalendarClock },
  { id: 2, label: 'Confirm', icon: Rocket }
];

export default function ElectionManagementPage({
  electionId
}: {
  electionId: string;
}) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [initialCandidateIds, setInitialCandidateIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [electionName, setElectionName] = useState<string>('');
  const [initialSchedule, setInitialSchedule] = useState<ElectionFormValues>({
    isElectionActive: false,
    contractAddress: '',
    schedule: {
      from: new Date(),
      to: new Date(new Date().setDate(new Date().getDate() + 7))
    }
  });

  const form = useForm<ElectionFormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: initialSchedule
  });

  const breadcrumbItems = [
    { title: 'Dashboard', link: '/admin' },
    { title: 'Election', link: '/admin/election' },
    { title: 'Setup', link: `/admin/election/${electionId}` }
  ];

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/candidates');
        if (res.ok) {
          const data = await res.json();
          setCandidates(data ?? []);
          const allIds = (data ?? []).map((c: Candidate) => c.id);
          setSelectedIds((prev) => (prev.length > 0 ? prev : allIds));
        }
      } catch {
        // ignore
      }
    })();
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `/api/election/settings?id=${encodeURIComponent(electionId)}`
        );
        if (cancelled) return;
        if (res.ok) {
          const data = await res.json();
          if (data?.schedule?.from && data?.schedule?.to) {
            const nextValues = {
              isElectionActive: Boolean(data.isElectionActive),
              contractAddress: data.contractAddress || '',
              schedule: {
                from: new Date(data.schedule.from),
                to: new Date(data.schedule.to)
              }
            };
            setInitialSchedule(nextValues);
            form.reset(nextValues);
          }
          if (typeof data?.name === 'string') {
            setElectionName(data.name);
          }
          if (Array.isArray(data?.candidateIds)) {
            const ids = data.candidateIds
              .map((v: any) => Number(v))
              .filter((n: number) => Number.isFinite(n));
            setInitialCandidateIds(ids);
            if (ids.length > 0) setSelectedIds(ids);
          }
        }
      } catch (error) {
        if (cancelled) return;
        toast({
          title: 'Gagal memuat pengaturan pemilu',
          description:
            error instanceof Error
              ? error.message
              : 'Periksa koneksi atau konfigurasi server.',
          variant: 'destructive'
        });
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [form, electionId]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const saveSettings = async (data: ElectionFormValues) => {
    try {
      await fetch('/api/election/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: electionId,
          isElectionActive: true,
          candidateIds: selectedIds,
          contractAddress: data.contractAddress,
          schedule: {
            from: data.schedule.from.toISOString(),
            to: data.schedule.to.toISOString()
          }
        })
      });
      toast({
        title: 'Election settings applied',
        description: 'Election settings have been updated successfully.'
      });
      setInitialSchedule(data);
      setInitialCandidateIds(selectedIds);
    } catch (error) {
      toast({
        title: 'Gagal menyimpan pengaturan pemilu',
        description:
          error instanceof Error
            ? error.message
            : 'Periksa koneksi atau konfigurasi server.',
        variant: 'destructive'
      });
      throw error;
    }
  };

  const onSubmit = async () => {
    setStep(2);
    setIsDialogOpen(true);
  };

  const handleConfirmSubmit = async () => {
    try {
      const isValid = await form.trigger();
      if (!isValid) {
        const errors = form.formState.errors;
        if (errors.schedule?.message) {
          toast({
            title: 'Invalid Schedule',
            description: errors.schedule.message,
            variant: 'destructive'
          });
        } else if (errors.schedule?.from?.message) {
          toast({
            title: 'Invalid Start Date',
            description: errors.schedule.from.message,
            variant: 'destructive'
          });
        } else if (errors.schedule?.to?.message) {
          toast({
            title: 'Invalid End Date',
            description: errors.schedule.to.message,
            variant: 'destructive'
          });
        } else {
          toast({
            title: 'Validation Error',
            description: 'Please check all fields and try again.',
            variant: 'destructive'
          });
        }
        setIsDialogOpen(false);
        return;
      }
      const formData = form.getValues();
      await saveSettings(formData);
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Form submission error:', error);
      toast({
        title: 'Submission Error',
        description: 'An error occurred while saving. Please try again.',
        variant: 'destructive'
      });
      setIsDialogOpen(false);
    }
  };

  const handleCancelConfirm = () => {
    form.reset(initialSchedule);
    if (initialCandidateIds.length > 0) {
      setSelectedIds(initialCandidateIds);
    } else if (candidates.length > 0) {
      setSelectedIds(candidates.map((c) => c.id));
    }
    setIsDialogOpen(false);
    setStep(1);
  };

  // ─── Loading Skeleton ───────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <PageContainer scrollable={true}>
        <div className="space-y-6">
          <Breadcrumbs items={breadcrumbItems} />
          <div className="space-y-2">
            <Skeleton className="h-9 w-64 bg-primary/10" />
            <Skeleton className="h-4 w-80 bg-primary/10" />
          </div>
          {/* Step Bar Skeleton */}
          <div className="flex gap-2">
            {[1, 2, 3].map((i) => (
              <Skeleton
                key={i}
                className="h-10 w-32 rounded-full bg-primary/10"
              />
            ))}
          </div>
          <div className="space-y-4 rounded-2xl border border-border/20 bg-background/40 p-6 backdrop-blur-xl">
            <Skeleton className="h-6 w-40 bg-primary/10" />
            <Skeleton className="h-4 w-56 bg-primary/10" />
            {[1, 2, 3].map((i) => (
              <Skeleton
                key={i}
                className="h-16 w-full rounded-xl bg-primary/10"
              />
            ))}
          </div>
        </div>
      </PageContainer>
    );
  }

  // ─── Step Indicator ─────────────────────────────────────────────────────────
  const StepIndicator = () => (
    <div className="flex items-center gap-1 sm:gap-2">
      {steps.map((s, i) => {
        const Icon = s.icon;
        const isActive = step === s.id;
        const isDone = step > s.id;
        return (
          <React.Fragment key={s.id}>
            <div
              className={cn(
                'flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-300',
                isActive
                  ? 'border-primary/50 bg-primary/20 text-primary shadow-[0_0_12px_rgba(var(--primary),0.3)]'
                  : isDone
                  ? 'border-green-500/30 bg-green-500/10 text-green-400'
                  : 'border-border/20 bg-background/40 text-muted-foreground'
              )}
            >
              {isDone ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Icon className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">{s.label}</span>
            </div>
            {i < steps.length - 1 && (
              <ChevronRight
                className={cn(
                  'h-3.5 w-3.5 shrink-0',
                  step > s.id ? 'text-green-400' : 'text-border/50'
                )}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );

  // ─── Candidate Preview in Confirm Dialog ────────────────────────────────────
  const SelectedCandidates = () => {
    const selected = candidates.filter((c) => selectedIds.includes(c.id));
    return (
      <div className="space-y-2">
        {selected.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No candidates selected.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selected.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1"
              >
                <span className="text-xs font-medium text-primary">
                  {c.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  — {c.party}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <PageContainer scrollable={true}>
      <div className="space-y-6">
        <Breadcrumbs items={breadcrumbItems} />

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-3xl font-extrabold text-transparent drop-shadow-sm">
              {electionName || 'Election Setup'}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Configure candidates, schedule, and activate the election.
            </p>
          </div>
          <StepIndicator />
        </div>

        {/* ── Step 0 : Candidates ─────────────────────────────────────────── */}
        {step === 0 && (
          <div className="space-y-4 rounded-2xl border border-border/20 bg-background/40 p-6 shadow-[0_0_20px_rgba(var(--primary),0.05)] backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <Users className="h-5 w-5 text-primary drop-shadow-[0_0_6px_rgba(var(--primary),0.8)]" />
                  Select Candidates
                </h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Choose the candidates to include in this election.
                </p>
              </div>
              <div className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {selectedIds.length} / {candidates.length} Selected
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {candidates.length === 0 ? (
                <div className="col-span-2 py-8 text-center">
                  <Users className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
                  <p className="text-sm text-muted-foreground">
                    No candidates found. Add candidates first.
                  </p>
                </div>
              ) : (
                candidates.map((c) => {
                  const isSelected = selectedIds.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-all duration-200',
                        isSelected
                          ? 'border-primary/50 bg-primary/10 shadow-[0_0_10px_rgba(var(--primary),0.15)]'
                          : 'border-border/20 bg-background/20 hover:border-border/50 hover:bg-background/40'
                      )}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={isSelected}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setSelectedIds((prev) => {
                            if (checked)
                              return prev.includes(c.id)
                                ? prev
                                : [...prev, c.id];
                            else return prev.filter((id) => id !== c.id);
                          });
                        }}
                      />
                      {/* Custom Checkbox */}
                      <div
                        className={cn(
                          'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all',
                          isSelected
                            ? 'border-primary bg-primary'
                            : 'border-border/50 bg-background/40'
                        )}
                      >
                        {isSelected && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary-foreground" />
                        )}
                      </div>
                      {/* Candidate Info */}
                      <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border/30">
                        {c.image && (
                          <Image
                            src={c.image}
                            alt={c.name}
                            fill
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p
                          className={cn(
                            'truncate text-sm font-semibold',
                            isSelected ? 'text-primary' : 'text-foreground'
                          )}
                        >
                          {c.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {c.party}
                        </p>
                      </div>
                    </label>
                  );
                })
              )}
            </div>

            <div className="flex justify-between border-t border-border/10 pt-2">
              <Button
                variant="outline"
                className="gap-2 border-white/10 bg-transparent hover:bg-white/5"
                onClick={() => window.open('/admin/candidates', '_blank')}
              >
                <ExternalLink className="h-4 w-4" />
                Manage Candidates
              </Button>
              <Button
                onClick={() => setStep(1)}
                disabled={candidates.length === 0 || selectedIds.length === 0}
                className="gap-2 bg-primary/80 shadow-[0_0_15px_rgba(var(--primary),0.4)] hover:bg-primary"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ── Step 1 : Schedule ───────────────────────────────────────────── */}
        {step === 1 && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-6 rounded-2xl border border-border/20 bg-background/40 p-6 shadow-[0_0_20px_rgba(var(--primary),0.05)] backdrop-blur-xl">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold">
                    <CalendarClock className="h-5 w-5 text-primary drop-shadow-[0_0_6px_rgba(var(--primary),0.8)]" />
                    Set Election Schedule
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Configure the contract address and schedule for this
                    election.
                  </p>
                </div>

                <FormField
                  control={form.control}
                  name="contractAddress"
                  render={({ field }) => (
                    <FormItem className="rounded-xl border border-border/20 bg-background/30 p-4">
                      <FormLabel className="mb-1 flex items-center gap-2 text-base font-semibold text-foreground">
                        <Rocket className="h-4 w-4 text-primary" />
                        Smart Contract Address
                      </FormLabel>
                      <FormDescription className="mb-3 text-xs text-muted-foreground">
                        The Ethereum address of the deployed smart contract for
                        this election.
                      </FormDescription>
                      <FormControl>
                        <div className="relative">
                          <Rocket className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <input
                            {...field}
                            placeholder="0x..."
                            className="flex h-10 w-full rounded-md border border-white/10 bg-background/50 px-9 py-2 text-sm transition-all focus:border-primary focus:ring-primary/50"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="schedule.from"
                  render={({ field }) => (
                    <FormItem className="rounded-xl border border-border/20 bg-background/30 p-4">
                      <FormLabel className="mb-1 flex items-center gap-2 text-base font-semibold text-foreground">
                        <Clock className="h-4 w-4 text-primary" />
                        Election Start
                      </FormLabel>
                      <FormDescription className="mb-3 text-xs text-muted-foreground">
                        Set when the election will begin.
                      </FormDescription>
                      <FormControl>
                        <DateTimePicker
                          label="Start"
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Select start date and time"
                          minDate={new Date()}
                          id="election-start"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="schedule.to"
                  render={({ field }) => (
                    <FormItem className="rounded-xl border border-border/20 bg-background/30 p-4">
                      <FormLabel className="mb-1 flex items-center gap-2 text-base font-semibold text-foreground">
                        <CalendarRange className="h-4 w-4 text-primary" />
                        Election End
                      </FormLabel>
                      <FormDescription className="mb-3 text-xs text-muted-foreground">
                        Set when the election will close.
                      </FormDescription>
                      <FormControl>
                        <DateTimePicker
                          label="End"
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Select end date and time"
                          minDate={form.watch('schedule.from') || new Date()}
                          id="election-end"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-between pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="gap-2 border-white/10 bg-transparent hover:bg-white/5"
                  onClick={() => setStep(0)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button
                  type="submit"
                  className="gap-2 bg-primary/80 shadow-[0_0_15px_rgba(var(--primary),0.4)] hover:bg-primary"
                >
                  Review & Confirm
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </Form>
        )}

        {/* ── Confirm Alert Dialog ────────────────────────────────────────── */}
        <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <AlertDialogContent className="max-w-lg border-white/10 bg-background/60 shadow-[0_0_40px_rgba(var(--primary),0.15)] backdrop-blur-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle className="bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-xl font-bold text-transparent">
                Confirm Election Settings
              </AlertDialogTitle>
              <AlertDialogDescription className="text-muted-foreground">
                Review your selections before launching the election.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="space-y-4 py-2">
              {/* Contract Summary */}
              <div className="space-y-2 rounded-xl border border-border/20 bg-background/30 p-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <Rocket className="h-4 w-4 text-primary" />
                  Contract Address
                </h3>
                <p className="break-all font-mono text-xs text-muted-foreground">
                  {form.getValues('contractAddress') ||
                    'Using default contract'}
                </p>
              </div>
              {/* Candidates Summary */}
              <div className="space-y-2 rounded-xl border border-border/20 bg-background/30 p-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <Users className="h-4 w-4 text-primary" />
                  Candidates
                </h3>
                <SelectedCandidates />
              </div>
              {/* Schedule Summary */}
              <div className="space-y-2 rounded-xl border border-border/20 bg-background/30 p-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <CalendarClock className="h-4 w-4 text-primary" />
                  Schedule
                </h3>
                <div className="space-y-1 text-sm">
                  <p className="text-muted-foreground">
                    <span className="font-medium text-foreground/80">
                      Start:{' '}
                    </span>
                    {form.getValues('schedule.from')?.toLocaleString()}
                  </p>
                  <p className="text-muted-foreground">
                    <span className="font-medium text-foreground/80">
                      End:{' '}
                    </span>
                    {form.getValues('schedule.to')?.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <AlertDialogFooter className="gap-2">
              <AlertDialogCancel
                onClick={handleCancelConfirm}
                className="border-white/10 bg-transparent hover:bg-white/5"
              >
                Back to Edit
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmSubmit}
                className="gap-2 bg-primary/80 shadow-[0_0_15px_rgba(var(--primary),0.5)] hover:bg-primary"
              >
                <Rocket className="h-4 w-4" />
                Confirm & Launch
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </PageContainer>
  );
}
