import DashboardLayout from '@/components/layout/dashboard-layout';
import { userNavItems } from '@/constants/data';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-background">
      <DashboardLayout navItems={userNavItems} showWallet={true}>
        {children}
      </DashboardLayout>
    </div>
  );
}
