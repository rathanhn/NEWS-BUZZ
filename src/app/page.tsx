
import { Suspense } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getHomepageFeed, getIndiaFeed, getPosts } from '@/services/articles';
import { KarnatakaNewsTab } from '@/components/news/KarnatakaNewsTab';
import { IndiaNewsTab } from '@/components/news/IndiaNewsTab';
import { UserFeedTab } from '@/components/news/UserFeedTab';
import { Spinner } from '@/components/ui/spinner';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { getFirestore } from 'firebase/firestore';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirebaseConfig } from '@/firebase/config';
import type { Article, Post } from '@/lib/types';

// Server-side only Firestore instance
function getDb() {
  const app = !getApps().length ? initializeApp(getFirebaseConfig()) : getApp();
  return getFirestore(app);
}

interface FeedData {
  karnataka: { articles: Article[], nextPage: string | null };
  india: { articles: Article[], nextPage: string | null };
  user: Post[];
}

async function getFeeds(): Promise<FeedData> {
  const db = getDb();
  
  // Use allSettled to ensure that the page doesn't crash if one of the APIs fails.
  const results = await Promise.allSettled([
    getHomepageFeed({ query: "Karnataka" }),
    getIndiaFeed({}),
    getPosts(db)
  ]);

  const karnatakaResult = results[0].status === 'fulfilled' 
    ? results[0].value 
    : { articles: [], nextPage: null };
  if (results[0].status === 'rejected') {
    console.error("Failed to fetch Karnataka feed:", results[0].reason);
  }

  const indiaResult = results[1].status === 'fulfilled'
    ? results[1].value
    : { articles: [], nextPage: null };
  if (results[1].status === 'rejected') {
     console.error("Failed to fetch India feed:", results[1].reason);
  }
    
  const userPosts = results[2].status === 'fulfilled'
    ? results[2].value
    : [];
  if (results[2].status === 'rejected') {
    console.error("Failed to fetch user posts:", results[2].reason);
  }

  return {
    karnataka: karnatakaResult,
    india: indiaResult,
    user: userPosts,
  };
}


export default async function Home() {
  const { karnataka, india, user: userPosts } = await getFeeds();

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
              <KarnatakaNewsTab 
                initialArticles={karnataka.articles} 
                initialNextPage={karnataka.nextPage}
              />
            </Suspense>
          </TabsContent>
          <TabsContent value="india">
            <Suspense fallback={<div className="flex justify-center p-8"><Spinner /></div>}>
              <IndiaNewsTab 
                initialArticles={india.articles}
                initialNextPage={india.nextPage}
              />
            </Suspense>
          </TabsContent>
          <TabsContent value="user-feed">
            <Suspense fallback={<div className="flex justify-center p-8"><Spinner /></div>}>
              <UserFeedTab initialPosts={userPosts} />
            </Suspense>
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </>
  );
}
