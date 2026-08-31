import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { createClient } from '@/lib/supabase/server';
import { UserProfile } from '@/types/database';

export const metadata: Metadata = {
  title: 'The Green Archives | DLSU CCS Thesis & Capstone Repository',
  description:
    'A centralized digital repository for the College of Computer Studies (CCS) at De La Salle University (IT, CT, ST departments).',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let userProfile: UserProfile | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('account_id', user.id)
        .single();
      userProfile = (data as unknown as UserProfile) || null;
    }
  } catch {
    // Gracefully handle unconfigured Supabase credentials on first boot
  }

  return (
    <html lang="en">
      <body className="flex flex-col min-h-screen bg-slate-50 antialiased">
        <Navbar userProfile={userProfile} />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
