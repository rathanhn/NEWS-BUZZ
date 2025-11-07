import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import FirebaseErrorListener from '@/components/FirebaseErrorListener';
import { ThemeProvider } from '@/components/theme-provider';
import { getSettings } from '@/services/settings';
import { FirebaseClientProvider } from '@/firebase';
import { UserProvider } from '@/firebase/auth/use-user';
import { AppWrapper } from '@/components/layout/AppWrapper';


export const metadata: Metadata = {
  title: 'Karnataka News Buzz',
  description: 'Your daily pulse of news from Karnataka and beyond.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSettings();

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
            <UserProvider>
              <AppWrapper settings={settings}>
                  <div className="relative flex min-h-screen flex-col">
                    {children}
                  </div>
              </AppWrapper>
              <Toaster />
              <FirebaseErrorListener />
            </UserProvider>
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
