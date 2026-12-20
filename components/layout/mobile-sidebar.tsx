'use client';
import { DashboardNav } from '@/components/dashboard-nav';
import { Icons } from '@/components/icons';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
// import { navItems } from '@/constants/data';
import { MenuIcon } from 'lucide-react';
import { useState } from 'react';
import { NavItem } from '@/types';

// import { Playlist } from "../data/playlists";

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  items: NavItem[];
  // playlists: Playlist[];
}

export function MobileSidebar({ className, items }: SidebarProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <MenuIcon />
        </SheetTrigger>
        <SheetContent side="left" className="!px-0">
          <div className="space-y-4 py-4">
            <div className="px-5 py-2">
              <div className="mb-4 flex items-center gap-3">
                <div className="relative">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/30 to-blue-500/30 blur-md" />
                  <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 to-blue-500/10 shadow-lg backdrop-blur-sm">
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
              <div className="space-y-1">
                <DashboardNav
                  items={items}
                  isMobileNav={true}
                  setOpen={setOpen}
                />
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
