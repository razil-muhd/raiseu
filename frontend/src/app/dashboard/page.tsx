import WelcomeBanner from '@/components/dashboard/WelcomeBanner';
import StatsRow from '@/components/dashboard/StatsRow';
import CVList from '@/components/dashboard/CVList';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard — RAISEU',
  description: 'Manage your CVs, view ATS scoring reports, and get AI recommendations.',
};

export default function DashboardPage() {
  return (
    <div className="min-h-screen w-full bg-[#FAFBFB] flex flex-col">
      
      {/* DASHBOARD BODY */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 sm:px-10 flex flex-col gap-8">
        {/* Welcome message section */}
        <WelcomeBanner />

        {/* Stats metrics row */}
        <StatsRow />

        {/* CV items list */}
        <CVList />
      </main>
    </div>
  );
}
