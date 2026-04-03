'use client';

import * as React from 'react';
import { useEffect, useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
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
import {
  Popover,
  PopoverTrigger,
  PopoverContent
} from '@/components/ui/popover';
import PageContainer from '@/components/layout/page-container';
import {
  AlertDialog,
  AlertDialogTrigger,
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

type Candidate = {
  id: number;
  name: string;
  party: string;
  image: string;
  bio: string;
};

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
  const [initialSchedule, setInitialSchedule] = useState({
    isElectionActive: false,
    schedule: {
      from: new Date(),
      to: new Date(new Date().setDate(new Date().getDate() + 7))
    }
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: initialSchedule
  });

  // Breadcrumbs data
  const breadcrumbItems = [
    { title: 'Dashboard', link: '/admin' },
    { title: 'Election', link: '/admin/election' },
    { title: 'Setup', link: `/admin/election/${electionId}` }
  ];

  // Load candidates for Step 1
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
      } catch (e) {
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

  const saveSettings = async (data: z.infer<typeof FormSchema>) => {
    try {
      await fetch('/api/election/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: electionId,
          isElectionActive: true,
          candidateIds: selectedIds,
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

  // implementasi untuk validation check
  // const onSubmit = async (data: z.infer<typeof FormSchema>) => {
  //   try {
  //     // Manual validation check (optional - schema sudah handle ini)
  //     if (data.schedule.from >= data.schedule.to) {
  //       toast({
  //         title: "Invalid Schedule",
  //         description: "End date and time must be after start date and time.",
  //         variant: "destructive",
  //       })
  //       return
  //     }

  //     // Check if dates are in the past
  //     if (data.schedule.from < new Date()) {
  //       toast({
  //         title: "Invalid Start Date",
  //         description: "Start date cannot be in the past.",
  //         variant: "destructive",
  //       })
  //       return
  //     }

  //     await setDoc(doc(db, "election", "settings"), {
  //       isElectionActive: data.isElectionActive,
  //       schedule: {
  //         from: data.schedule.from.toISOString(),
  //         to: data.schedule.to.toISOString(),
  //       },
  //     })

  //     toast({
  //       title: "Election settings applied",
  //       description: "Election settings have been updated successfully.",
  //     })
  //   } catch (error) {
  //     console.error("Error updating election settings:", error)
  //     toast({
  //       title: "Error",
  //       description: "Failed to update election settings. Please try again.",
  //       variant: "destructive",
  //     })
  //   }
  // }

  // Handler untuk AlertDialog confirmation dengan error handling
  const handleConfirmSubmit = async () => {
    try {
      // Trigger form validation
      const isValid = await form.trigger();

      if (!isValid) {
        // Get form errors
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

  // skeleton loading ui
  if (isLoading) {
    return (
      <PageContainer scrollable={true}>
        <div className="space-y-4">
          {/* Breadcrumbs skeleton */}
          <Breadcrumbs items={breadcrumbItems} />

          {/* Title and description skeleton */}
          <h1 className="text-3xl font-bold tracking-tight">
            Election Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage election schedule for the current election.
          </p>

          {/* Form fields skeleton */}
          <div className="space-y-6">
            {/* Start Date & Time skeleton */}
            <div className="space-y-4 rounded-lg border p-4">
              <Skeleton className="h-6 w-32" /> {/* Label */}
              <Skeleton className="h-4 w-48" /> {/* Description */}
              <div className="flex gap-4">
                <div className="flex-1 space-y-3">
                  {/* <Skeleton className="h-4 w-20" /> */}
                  <Skeleton className="h-8 w-full" /> {/* Date picker */}
                </div>
                <div className="min-w-[120px] space-y-3">
                  {/* <Skeleton className="h-4 w-12" /> */}
                  <Skeleton className="h-8 w-full" /> {/* Time input */}
                </div>
              </div>
            </div>

            {/* End Date & Time skeleton */}
            <div className="space-y-4 rounded-lg border p-4">
              <Skeleton className="h-6 w-28" /> {/* Label */}
              <Skeleton className="h-4 w-52" /> {/* Description */}
              <div className="flex gap-4">
                <div className="flex-1 space-y-3">
                  {/* <Skeleton className="h-4 w-18" /> */}
                  <Skeleton className="h-8 w-full" /> {/* Date picker */}
                </div>
                <div className="min-w-[120px] space-y-3">
                  {/* <Skeleton className="h-4 w-12" /> */}
                  <Skeleton className="h-8 w-full" /> {/* Time input */}
                </div>
              </div>
            </div>

            {/* Button skeleton */}
            <div className="flex justify-end">
              <Skeleton className="h-8 w-32" />
            </div>
          </div>
        </div>
      </PageContainer>
    );
  }

  const renderStepHeader = () => (
    <div className="flex items-center gap-2 text-sm">
      <div
        className={cn(
          'rounded-full px-2 py-1',
          step === 0 ? 'bg-primary text-primary-foreground' : 'bg-muted'
        )}
      >
        1. Candidates
      </div>
      <div
        className={cn(
          'rounded-full px-2 py-1',
          step === 1 ? 'bg-primary text-primary-foreground' : 'bg-muted'
        )}
      >
        2. Schedule
      </div>
      <div
        className={cn(
          'rounded-full px-2 py-1',
          step === 2 ? 'bg-primary text-primary-foreground' : 'bg-muted'
        )}
      >
        3. Confirm
      </div>
    </div>
  );

  const SelectedCandidates = () => {
    const selected = candidates.filter((c) => selectedIds.includes(c.id));
    return (
      <div className="space-y-2">
        {selected.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No candidates selected.
          </p>
        ) : (
          <ul className="ml-5 list-disc">
            {selected.map((c) => (
              <li key={c.id}>
                {c.name} — {c.party}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <PageContainer scrollable={true}>
      <div className="space-y-4">
        <Breadcrumbs items={breadcrumbItems} />
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">
            {electionName || 'Election Setup'}
          </h1>
          {renderStepHeader()}
        </div>
        <p className="text-sm text-muted-foreground">
          Configure candidates, schedule, and start the election.
        </p>

        {/* Step Content */}
        {step === 0 && (
          <div className="space-y-4 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Select Candidates</h2>
                <p className="text-sm text-muted-foreground">
                  Choose the candidates to include in this election.
                </p>
              </div>
              <div className="text-sm text-muted-foreground">
                Selected: {selectedIds.length}
              </div>
            </div>
            <div className="space-y-2">
              {candidates.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No candidates found. Add candidates first in the Candidates
                  menu.
                </p>
              ) : (
                candidates.map((c) => (
                  <label
                    key={c.id}
                    className="flex items-center gap-3 rounded-md border p-3"
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(c.id)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setSelectedIds((prev) => {
                          if (checked) {
                            return prev.includes(c.id) ? prev : [...prev, c.id];
                          } else {
                            return prev.filter((id) => id !== c.id);
                          }
                        });
                      }}
                    />
                    <span className="font-medium">{c.name}</span>
                    <span className="text-xs text-muted-foreground">
                      — {c.party}
                    </span>
                  </label>
                ))
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => window.open('/admin/candidates', '_blank')}
              >
                Manage Candidates
              </Button>
              <Button
                onClick={() => setStep(1)}
                disabled={candidates.length === 0 || selectedIds.length === 0}
              >
                Next
              </Button>
            </div>
          </div>
        )}

        {step === 1 && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="schedule.from"
                render={({ field }) => (
                  <FormItem className="rounded-lg border p-4">
                    <FormLabel className="mb-2 block text-base">
                      Election Start
                    </FormLabel>
                    <FormDescription>
                      Set when the election will start.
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
                  <FormItem className="rounded-lg border p-4">
                    <FormLabel className="mb-2 block text-base">
                      Election End
                    </FormLabel>
                    <FormDescription>
                      Set when the election will end.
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
              <div className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(0)}
                >
                  Back
                </Button>
                <Button type="submit">Next</Button>
              </div>
            </form>
          </Form>
        )}

        <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Election Settings</AlertDialogTitle>
              <AlertDialogDescription>
                Review candidates and schedule before starting the election.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-4 py-2">
              <div>
                <h3 className="mb-1 font-semibold">Candidates</h3>
                <SelectedCandidates />
              </div>
              <div className="text-sm">
                <h3 className="mb-1 font-semibold">Schedule</h3>
                <p>From: {form.getValues('schedule.from')?.toLocaleString()}</p>
                <p>To: {form.getValues('schedule.to')?.toLocaleString()}</p>
              </div>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={handleCancelConfirm}>
                Batalkan
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmSubmit}>
                Confirm & Start
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </PageContainer>
  );
}
