import DashboardLayout from '@/components/layout/dashboard-layout';
import { userNavItems } from '@/constants/data';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-background bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-background via-background to-primary/10 dark:to-primary/20">
      <DashboardLayout navItems={userNavItems}>{children}</DashboardLayout>
    </div>
  );
}
