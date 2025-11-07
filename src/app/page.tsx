import { Suspense } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getPosts } from '@/services/articles';
import { KarnatakaNewsTab } from '@/components/news/KarnatakaNewsTab';
import { IndiaNewsTab } from '@/components/news/IndiaNewsTab';
import { UserFeedTab } from '@/components/news/UserFeedTab';
import { Spinner } from '@/components/ui/spinner';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { getFirestore } from 'firebase/firestore';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirebaseConfig } from '@/firebase/config';

// Server-side only Firestore instance
function getDb() {
  const app = !getApps().length ? initializeApp(getFirebaseConfig()) : getApp();
  return getFirestore(app);
}

export default async function Home() {
  const db = getDb();
  // Pre-fetch user posts for the user feed tab
  const initialPosts = await getPosts(db);

  return (
    <>
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <Tabs defaultValue="karnataka" className="w-full">
          <TabsList className="grid w-full grid-cols-3 md:w-1/2 mx-auto">
            <TabsTrigger value="karnataka">Karnataka News</TabsTrigger>
            <TabsTrigger value="india">India News</TabsTrigger>
            <TabsTrigger value="user-feed">User Feeds</TabsTrigger>
          </TabsList>
          <TabsContent value="karnataka">
            <Suspense fallback={<div className="flex justify-center p-8"><Spinner /></div>}>
              <KarnatakaNewsTab />
            </Suspense>
          </TabsContent>
          <TabsContent value="india">
            <Suspense fallback={<div className="flex justify-center p-8"><Spinner /></div>}>
              <IndiaNewsTab />
            </Suspense>
          </TabsContent>
          <TabsContent value="user-feed">
            <Suspense fallback={<div className="flex justify-center p-8"><Spinner /></div>}>
              <UserFeedTab initialPosts={initialPosts} />
            </Suspense>
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </>
  );
}
