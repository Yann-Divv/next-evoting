'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink, CalendarFold } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface CountdownProps {
  schedule: { from: Date; to: Date } | null;
  title?: string;
  description?: string;
  linkText?: string;
  linkUrl?: string;
}

export default function ElectionCountdown({
  schedule,
  title = 'Countdown',
  description = 'Get ready to cast your vote in the upcoming election!',
  linkText = 'Voter Information',
  linkUrl = '/voter-info'
}: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });
  const [status, setStatus] = useState<
    'before' | 'during' | 'after' | 'loading'
  >('loading');

  useEffect(() => {
    if (!schedule) {
      setStatus('loading');
      return;
    }

    const getStatus = (now: Date) => {
      if (now < schedule.from) return 'before' as const;
      if (now > schedule.to) return 'after' as const;
      return 'during' as const;
    };

    const calculateTimeLeft = (target: Date) => {
      const now = new Date();
      const difference = target.getTime() - now.getTime();

      if (difference <= 0) {
        return {
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0
        };
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      };
    };

    const initialStatus = getStatus(new Date());
    setStatus(initialStatus);
    const initialTarget =
      initialStatus === 'before'
        ? schedule.from
        : initialStatus === 'during'
        ? schedule.to
        : null;
    if (initialTarget) setTimeLeft(calculateTimeLeft(initialTarget));

    // Update every second
    const timer = setInterval(() => {
      const now = new Date();
      const nextStatus = getStatus(now);
      setStatus(nextStatus);

      const target =
        nextStatus === 'before'
          ? schedule.from
          : nextStatus === 'during'
          ? schedule.to
          : null;
      if (target) setTimeLeft(calculateTimeLeft(target));
    }, 1000);

    // Clear interval on unmount
    return () => clearInterval(timer);
  }, [schedule]);

  return (
    <Card className="group border-border/20 bg-background/40 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center">
          <CalendarFold className="mr-2 text-primary transition-all group-hover:drop-shadow-[0_0_8px_hsla(var(--primary),0.8)]" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* state when loading data using skeleton */}
        {status === 'loading' && (
          <div className="space-y-4">
            {/* Box info skeleton */}
            <Skeleton className="rounded-lg p-4">
              <Skeleton className="mx-auto mb-2 h-4 w-3/4" />
              <Skeleton className="mx-auto h-3 w-1/2" />
            </Skeleton>

            {/* Paragraph skeleton */}
            <div className="text-center">
              <Skeleton className="mx-auto h-4 w-3/4" />
            </div>

            {/* Button skeleton */}
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
        )}

        {/* state when date now is behind schedule (not started yet) */}
        {status === 'before' && (
          <>
            <div className="rounded-lg bg-yellow-100 p-4 text-center font-semibold text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
              <p className="font-bold">The election has not started yet.</p>
              <p className="text-sm">
                Will begin at {schedule?.from.toLocaleString('en-GB')}
              </p>
            </div>
            <div className="grid grid-cols-4 gap-2 rounded-xl border border-primary/20 bg-background/50 p-4 shadow-[inset_0_0_20px_hsla(var(--primary),0.1)] backdrop-blur-md">
              {['Days', 'Hours', 'Minutes', 'Seconds'].map((label, idx) => {
                const value = [
                  timeLeft.days,
                  timeLeft.hours,
                  timeLeft.minutes,
                  timeLeft.seconds
                ][idx];
                return (
                  <div
                    key={label}
                    className="flex flex-col items-center justify-center rounded-lg border border-white/5 bg-background/40 py-2 shadow-sm"
                  >
                    <span className="text-3xl font-bold text-primary drop-shadow-[0_0_8px_hsla(var(--primary),0.8)]">
                      {String(value).padStart(2, '0')}
                    </span>
                    <span className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="text-center text-gray-600">
              <p>
                The Election is not started yet! You can see the guide here
                before election.
              </p>
            </div>
            <Button variant="outline" className="w-full" asChild>
              <a href={linkUrl} className="flex items-center justify-center">
                {linkText}
                <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </>
        )}

        {/* state when date now is after schedule (already finish) */}
        {status === 'after' && (
          <>
            <div className="rounded-lg bg-green-100 p-4 text-center font-semibold text-green-800 dark:bg-green-900 dark:text-green-200">
              <p className="font-bold">The election has finished!</p>
              <p className="text-sm">Thank you for participating.</p>
            </div>
            <div className="text-center text-gray-600">
              <p>
                The Election is currently closed! You can now see the result
                here.
              </p>
            </div>
            <Button variant="outline" className="w-full" asChild>
              <a
                href="/dashboard/results"
                className="flex items-center justify-center"
              >
                See Results
                <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </>
        )}

        {/* state when date now is during schedule */}
        {status === 'during' && (
          <>
            <div className="grid grid-cols-4 gap-2 rounded-xl border border-primary/20 bg-background/50 p-4 shadow-[inset_0_0_20px_hsla(var(--primary),0.1)] backdrop-blur-md">
              {['Days', 'Hours', 'Minutes', 'Seconds'].map((label, idx) => {
                const value = [
                  timeLeft.days,
                  timeLeft.hours,
                  timeLeft.minutes,
                  timeLeft.seconds
                ][idx];
                return (
                  <div
                    key={label}
                    className="flex flex-col items-center justify-center rounded-lg border border-white/5 bg-background/40 py-2 shadow-sm"
                  >
                    <span className="text-3xl font-bold text-primary drop-shadow-[0_0_8px_hsla(var(--primary),0.8)]">
                      {String(value).padStart(2, '0')}
                    </span>
                    <span className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="text-center text-gray-600">
              <p>{description}</p>
            </div>
            <Button variant="outline" className="w-full" asChild>
              <a href={linkUrl} className="flex items-center justify-center">
                {linkText}
                <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
