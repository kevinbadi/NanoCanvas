import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { getUserById } from '@/lib/auth';
import DashboardNav from '@/components/DashboardNav';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const userId = await getSession();
  
  if (!userId) {
    redirect('/auth/signin');
  }

  const user = getUserById(userId);
  
  if (!user) {
    redirect('/auth/signin');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav user={user} />
      <main className="ml-64 pt-16 p-6 min-h-screen">
        {children}
      </main>
    </div>
  );
}
