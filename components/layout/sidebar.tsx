'use client';
import { DashboardNav } from '@/components/dashboard-nav';
import { useSidebar } from '@/hooks/useSidebar';
import { cn } from '@/lib/utils';
import { Icons } from '@/components/icons';
import { ChevronLeft, LogOut, User } from 'lucide-react';
import Link from 'next/link';
import { NavItem } from '@/types';
import { useSession, signOut } from 'next-auth/react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

type SidebarProps = {
  className?: string;
  items: NavItem[];
};

export default function Sidebar({ className, items }: SidebarProps) {
  const { isMinimized, toggle } = useSidebar();
  const { data: session } = useSession();

  const handleToggle = () => {
    toggle();
  };

  return (
    <aside
      className={cn(
        `relative hidden h-screen flex-none border-r border-border/20 bg-background/40 shadow-[4px_0_24px_rgba(0,0,0,0.02)] backdrop-blur-xl transition-[width] duration-500 md:block dark:shadow-[4px_0_24px_rgba(255,255,255,0.02)]`,
        !isMinimized ? 'w-64' : 'w-[72px]',
        className
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="hidden p-5 pt-10 lg:block">
            <Link href={'#'} className="flex items-center">
              {!isMinimized ? (
                <div className="group flex items-center gap-3">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/30 to-blue-500/30 blur-md transition-all duration-500 group-hover:blur-lg" />
                    <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 to-blue-500/10 shadow-lg backdrop-blur-sm transition-all duration-300 group-hover:scale-105 group-hover:border-primary/40">
                      <Icons.chainVoteShield className="h-7 w-7 text-primary drop-shadow-[0_0_8px_hsla(var(--primary),0.4)]" />
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="bg-gradient-to-r from-primary via-blue-500 to-indigo-500 bg-clip-text text-xl font-black tracking-tight text-transparent">
                      CHAIN
                    </span>
                    <span className="-mt-1 bg-gradient-to-r from-indigo-500 via-blue-500 to-primary bg-clip-text text-xl font-black tracking-tight text-transparent">
                      VOTE
                    </span>
                  </div>
                </div>
              ) : (
                <div className="group flex w-full justify-center">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/30 to-blue-500/30 blur-md transition-all duration-500 group-hover:blur-lg" />
                    <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 to-blue-500/10 shadow-lg backdrop-blur-sm transition-all duration-300 group-hover:scale-105 group-hover:border-primary/40">
                      <Icons.chainVoteShield className="h-7 w-7 text-primary drop-shadow-[0_0_8px_hsla(var(--primary),0.4)]" />
                    </div>
                  </div>
                </div>
              )}
            </Link>
          </div>
          <div className="space-y-4 py-4">
            <div className="px-3 py-2">
              <div className="mt-3 space-y-1">
                <DashboardNav items={items} />
              </div>
            </div>
          </div>
        </div>

        {/* User Profile Section at Bottom */}
        <div className="border-t border-border/20 p-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-xl p-2 transition-all hover:bg-primary/10',
                  isMinimized && 'justify-center p-1'
                )}
              >
                <Avatar className="h-9 w-9 border border-primary/20 shadow-sm transition-transform hover:scale-105">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {session?.user?.name?.[0] || 'U'}
                  </AvatarFallback>
                </Avatar>
                {!isMinimized && (
                  <div className="flex flex-col overflow-hidden">
                    <span className="truncate text-sm font-semibold text-foreground">
                      {session?.user?.name || 'User Account'}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      Online
                    </span>
                  </div>
                )}
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="mb-2 w-56 rounded-2xl border-border/50 bg-background/80 backdrop-blur-xl"
              align={isMinimized ? 'center' : 'start'}
              side="right"
              sideOffset={12}
            >
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-semibold leading-none">
                    {session?.user?.name}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {session?.user?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-border/50" />
              <DropdownMenuItem className="cursor-pointer rounded-lg transition-colors focus:bg-primary/10 focus:text-primary">
                <User className="mr-2 h-4 w-4" />
                <span>Account Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-border/50" />
              <DropdownMenuItem
                onClick={() => signOut({ callbackUrl: '/' })}
                className="cursor-pointer rounded-lg text-destructive transition-colors focus:bg-destructive/10 focus:text-destructive"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <ChevronLeft
        className={cn(
          'absolute -right-3 top-10 z-50 cursor-pointer rounded-full border border-border/50 bg-background/50 text-3xl text-foreground shadow-[0_0_15px_rgba(0,0,0,0.1)] backdrop-blur-md transition-all duration-300 hover:bg-primary/20 hover:text-primary dark:shadow-[0_0_15px_rgba(255,255,255,0.05)]',
          isMinimized && 'rotate-180'
        )}
        onClick={handleToggle}
      />
    </aside>
  );
}
