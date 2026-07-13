'use client';
import { DashboardNav } from '@/components/dashboard-nav';
// import { navItems } from '@/constants/data';
import { useSidebar } from '@/hooks/useSidebar';
import { cn } from '@/lib/utils';
import { ChevronLeft, Vote } from 'lucide-react';
import Link from 'next/link';
import { NavItem } from '@/types';

type SidebarProps = {
  className?: string;
  items: NavItem[];
};

export default function Sidebar({ className, items }: SidebarProps) {
  const { isMinimized, toggle } = useSidebar();

  const handleToggle = () => {
    toggle();
  };

  return (
    <aside
      className={cn(
        `relative hidden h-screen flex-none border-r border-border/20 bg-background/40 shadow-[4px_0_24px_rgba(0,0,0,0.02)] backdrop-blur-xl transition-[width] duration-500 md:block dark:shadow-[4px_0_24px_rgba(255,255,255,0.02)]`,
        !isMinimized ? 'w-72' : 'w-[72px]',
        className
      )}
    >
      <div className="hidden p-5 pt-10 lg:block">
        <Link href={'#'} className="flex items-start">
          {!isMinimized && (
            <>
              <Vote className="mr-2 h-6 w-6 text-primary drop-shadow-[0_0_10px_hsla(var(--primary),0.5)]" />
              <span className="bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-xl font-bold tracking-wider text-transparent">
                CHAIN VOTE
              </span>
            </>
          )}
        </Link>
      </div>
      <ChevronLeft
        className={cn(
          'absolute -right-3 top-10 z-50 cursor-pointer rounded-full border border-border/50 bg-background/50 text-3xl text-foreground shadow-[0_0_15px_rgba(0,0,0,0.1)] backdrop-blur-md transition-all duration-300 hover:bg-primary/20 hover:text-primary dark:shadow-[0_0_15px_rgba(255,255,255,0.05)]',
          isMinimized && 'rotate-180'
        )}
        onClick={handleToggle}
      />
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <div className="mt-3 space-y-1">
            <DashboardNav items={items} />
          </div>
        </div>
      </div>
    </aside>
  );
}
