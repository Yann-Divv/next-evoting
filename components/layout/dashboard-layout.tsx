import Header from '@/components/layout/header';
import Sidebar from '@/components/layout/sidebar';
import type { Metadata } from 'next';
import { NavItem } from '@/types';

export const metadata: Metadata = {
  title: 'Next Shadcn Dashboard Starter',
  description: 'Basic dashboard with Next.js and Shadcn'
};

export default function DashboardLayout({
  children,
  navItems,
  showWallet = false
}: {
  children: React.ReactNode;
  navItems: NavItem[];
  showWallet?: boolean;
}) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar items={navItems} />
      <main className="relative w-full flex-1 overflow-y-auto overflow-x-hidden">
        <Header items={navItems} showWallet={showWallet} />
        {children}
      </main>
    </div>
  );
}
