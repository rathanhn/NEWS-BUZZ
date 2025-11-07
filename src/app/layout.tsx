import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/hooks/use-auth';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import FirebaseErrorListener from '@/components/FirebaseErrorListener';
import { ThemeProvider } from '@/components/theme-provider';
import { getSettings } from '@/services/settings';
import { isAdmin } from '@/lib/admin';
import { auth } from '@/lib/firebase';
import { MaintenancePage } from '@/components/layout/MaintenancePage';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { UserProfile } from '@/lib/types';


export const metadata: Metadata = {
  title: 'Karnataka News Buzz',
  description: 'Your daily pulse of news from Karnataka and beyond.',
};

async function checkUserRole(uid: string): Promise<string | undefined> {
    if (!uid) return undefined;
    const userDocRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userDocRef);
    return userDoc.exists() ? userDoc.data().role : undefined;
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSettings();
  
  // This is a workaround to get user on the server in a layout
  const currentUser = auth.currentUser;
  const userRole = currentUser ? await checkUserRole(currentUser.uid) : undefined;
  const userIsAdmin = userRole === 'admin';

  if (settings.maintenanceMode && !userIsAdmin) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={cn('font-body antialiased', 'min-h-screen bg-background font-sans')}>
                <MaintenancePage settings={settings} />
            </body>
        </html>
    )
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={cn('font-body antialiased', 'min-h-screen bg-background font-sans')}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <div className="relative flex min-h-screen flex-col">
              {children}
            </div>
            <Toaster />
            <FirebaseErrorListener />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
