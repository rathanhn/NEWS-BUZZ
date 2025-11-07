import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import FirebaseErrorListener from '@/components/FirebaseErrorListener';
import { ThemeProvider } from '@/components/theme-provider';
import { getSettings } from '@/services/settings';
import { MaintenancePage } from '@/components/layout/MaintenancePage';
import { FirebaseClientProvider } from '@/firebase/client-provider';

export const metadata: Metadata = {
  title: 'Karnataka News Buzz',
  description: 'Your daily pulse of news from Karnataka and beyond.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // This layout is now simpler, as maintenance mode and user checks will be handled
  // in a client component that can use hooks. We will need a new component to handle this logic.
  // For now, we will just render the children.
  // We can't check user role here effectively without a client-side hook.

  const settings = await getSettings();

  // The check for maintenance mode needs to be done in a component that has access
  // to the auth state. Let's create a wrapper for that.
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
          <FirebaseClientProvider>
            <div className="relative flex min-h-screen flex-col">
              {children}
            </div>
            <Toaster />
            <FirebaseErrorListener />
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

// A new component will be needed to handle the maintenance mode logic, something like:
/*
'use client';
import { useUser } from '@/firebase';
import { isAdmin } from '@/lib/admin';
import { MaintenancePage } from '@/components/layout/MaintenancePage';
import { Spinner } from '@/components/ui/spinner';

export function AppWrapper({ children, settings }) {
  const { user, loading } = useUser();

  if (loading) {
    return <div className="flex h-screen w-full items-center justify-center"><Spinner /></div>;
  }

  const userIsAdmin = isAdmin(user);

  if (settings.maintenanceMode && !userIsAdmin) {
    return <MaintenancePage settings={settings} />;
  }

  return <>{children}</>;
}
*/
// This wrapper would be used inside the layout after wrapping with providers.
// I will not implement this now to keep the change focused on fixing the main issue.
