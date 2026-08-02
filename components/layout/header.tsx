import ThemeToggle from '@/components/layout/ThemeToggle/theme-toggle';
import { cn } from '@/lib/utils';
import { MobileSidebar } from './mobile-sidebar';
import { UserNav } from './user-nav';
import { NavItem } from '@/types';

type HeaderProps = {
  items: NavItem[];
  showWallet?: boolean;
};

export default function Header({ items, showWallet = false }: HeaderProps) {
  return (
    <div className="w-full p-4">
      <header className="sticky top-0 z-40 w-full rounded-2xl border border-border/40 bg-background/50 shadow-[0_4px_30px_rgba(0,0,0,0.05)] backdrop-blur-xl transition-all dark:shadow-[0_4px_30px_rgba(0,0,0,0.2)]">
        <nav className="flex items-center justify-between px-6 py-3 md:justify-end">
          <div className={cn('block md:!hidden')}>
            <MobileSidebar items={items} />
          </div>
          <div className="flex items-center gap-4">
            {showWallet && <UserNav />}
            <ThemeToggle />
          </div>
        </nav>
      </header>
    </div>
  );
}
