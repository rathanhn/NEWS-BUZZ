

'use server';

import type { Article, Post } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { collection, query, orderBy, getDocs, addDoc, serverTimestamp, type Firestore } from "firebase/firestore";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface FeedResponse {
  articles: Article[];
  nextPage?: string | null;
}

// --- Mock Firestore Data ---
const firestoreArticles: Article[] = [
  {
    id: 'fs-1',
    title: 'Karnataka Budget 2024: Key Highlights for Bangalore',
    description: 'The state government unveiled a new budget with significant investments in Bangalore\'s infrastructure, including new metro lines and road developments.',
    imageUrl: PlaceHolderImages[0].imageUrl,
    imageHint: PlaceHolderImages[0].imageHint,
    source: 'Karnataka News Buzz',
    url: '/article/karnataka-budget-2024',
    publishedAt: new Date(Date.now() - 86400000 * 1).toISOString(), // 1 day ago
    author: 'KNB Staff',
    category: 'Politics',
  },
  {
    id: 'fs-2',
    title: 'Tech Hubs Expand Beyond Bangalore: New Policies Announced',
    description: 'To foster growth across the state, the Karnataka government has announced new incentives for tech companies setting up offices in Mysore, Mangalore, and Hubli.',
    imageUrl: PlaceHolderImages[1].imageUrl,
    imageHint: PlaceHolderImages[1].imageHint,
    source: 'Karnataka News Buzz',
    url: '/article/tech-hubs-expand',
    publishedAt: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
    author: 'KNB Staff',
    category: 'Technology',
  },
];

async function getFirestoreArticles(): Promise<Article[]> {
  // In a real app, this would fetch from Firestore
  return Promise.resolve(firestoreArticles);
}

// --- External API Fetching ---
async function fetchFromNewsdata(query: string, page?: string): Promise<{ articles: Article[], nextPage: string | null }> {
  const apiKey = process.env.NEXT_PUBLIC_NEWSDATA_API_KEY;
  if (!apiKey || apiKey === 'pub_6631bf0fb1ce4c458154123dd38540cf') {
    console.warn('Newsdata.io API key is not configured or is a sample key. Please add a valid NEXT_PUBLIC_NEWSDATA_API_KEY to your .env file.');
    return { articles: [], nextPage: null };
  }
  let url = `https://newsdata.io/api/1/latest?apikey=${apiKey}&qInTitle=${encodeURIComponent(query)}&country=in&language=en&image=1`;
  if (page) {
    url += `&page=${page}`;
  }

  try {
    console.log(`Fetching articles from Newsdata.io for query: "${query}"`);
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) {
        const errorBody = await res.json();
        console.error(`Newsdata API request failed with status ${res.status}:`, errorBody);
        throw new Error(`Newsdata API error: ${errorBody?.results?.message || 'You exceeded your assigned API credits, please check your plan and billing details.'}`);
    }
    const data = await res.json();
    console.log(`Successfully fetched ${data.results?.length || 0} articles from Newsdata.io.`);
    const articles = (data.results || []).map((item: any, index: number): Article => {
        const placeholder = PlaceHolderImages[(index + 2) % PlaceHolderImages.length];
        return ({
            id: item.article_id,
            title: item.title,
            description: item.description,
            imageUrl: item.image_url || placeholder.imageUrl,
            imageHint: placeholder.imageHint,
            source: item.source_id,
            url: item.link,
            publishedAt: new Date(item.pubDate).toISOString(),
            author: item.creator ? item.creator.join(', ') : 'Unknown',
            category: item.category ? item.category[0] : 'General',
        });
    });
    return { articles, nextPage: data.nextPage || null };
  } catch (error) {
    console.error("Failed to fetch from Newsdata.io:", error);
    // Return empty array on error to prevent crashing the app
    return { articles: [], nextPage: null };
  }
}

async function getExternalArticles(query: string, page?: string): Promise<FeedResponse> {
  const newsdataResult = await fetchFromNewsdata(query, page);
  console.log(`Found ${newsdataResult.articles.length} external articles for query "${query}".`);
  return newsdataResult;
}


// --- Combined Feed ---

function combineAndDeduplicate(allArticles: Article[]): Article[] {
  const uniqueArticles = new Map<string, Article>();
  allArticles.forEach(article => {
    if (!article.url) return;
    // Prioritize articles with images and descriptions
    const existing = uniqueArticles.get(article.url);
    if (!existing || (!existing.imageUrl && article.imageUrl) || (!existing.description && article.description)) {
      if(article.title && article.title !== '[Removed]') {
        uniqueArticles.set(article.url, article);
      }
    }
  });
  return Array.from(uniqueArticles.values());
}

export async function getHomepageFeed({ query = "Karnataka", page }: { query?: string; page?: string }): Promise<FeedResponse> {
  console.log(`Getting homepage feed for query: "${query}", page: ${page}`);
  const [internal, externalResponse] = await Promise.all([
    page ? Promise.resolve([]) : getFirestoreArticles(), // only include internal on first page
    getExternalArticles(query, page),
  ]);

  const combined = [...internal, ...externalResponse.articles];
  console.log(`Total articles before deduplication: ${combined.length}`);
  const deduplicated = combineAndDeduplicate(combined);
  
  deduplicated.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  console.log(`Returning ${deduplicated.length} articles for homepage feed.`);
  return { articles: deduplicated, nextPage: externalResponse.nextPage };
}

export async function getIndiaFeed({ page }: { page?: string }): Promise<FeedResponse> {
    const query = "India";
    console.log(`Getting India feed, page: ${page}`);
    const [internal, externalResponse] = await Promise.all([
        page ? Promise.resolve([]) : getFirestoreArticles(),
        getExternalArticles(query, page),
      ]);
    
    const combined = [...internal, ...externalResponse.articles];
    console.log(`Total articles for India feed before deduplication: ${combined.length}`);
    const deduplicated = combineAndDeduplicate(combined);
    deduplicated.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    console.log(`Returning ${deduplicated.length} articles for India feed.`);
    return { articles: deduplicated, nextPage: externalResponse.nextPage };
}

export async function searchArticles(query: string): Promise<Article[]> {
   console.log(`Searching articles for query: "${query}"`);
   const [internal, external] = await Promise.all([
    getFirestoreArticles(),
    getExternalArticles(query).then(res => res.articles),
  ]);

  const filteredInternal = internal.filter(article => 
    article.title.toLowerCase().includes(query.toLowerCase()) || 
    article.description?.toLowerCase().includes(query.toLowerCase())
  );
  
  const combined = [...filteredInternal, ...external];
  const deduplicated = combineAndDeduplicate(combined);
  
  deduplicated.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  console.log(`Returning ${deduplicated.slice(0, 30).length} articles for search results.`);
  return deduplicated.slice(0, 30);
}

// --- User Posts ---
export async function getPosts(db: Firestore): Promise<Post[]> {
    const postsCollection = collection(db, 'posts');
    const q = query(postsCollection, orderBy('createdAt', 'desc'));
    
    try {
        console.log("Fetching user posts from Firestore.");
        const querySnapshot = await getDocs(q);
        const posts: Post[] = querySnapshot.docs.map(doc => {
            const data = doc.data();
            // Manually construct the object to ensure type safety and serialization.
            // This prevents passing non-serializable data from server to client.
            return {
                id: doc.id,
                title: data.title,
                description: data.description,
                authorId: data.authorId,
                authorName: data.authorName,
                authorPhotoURL: data.authorPhotoURL,
                category: data.category,
                location: data.location,
                imageUrl: data.imageUrl || null,
                imagePath: data.imagePath || '',
                createdAt: data.createdAt.toDate().toISOString(), // Convert Timestamp to ISO String
            } as Post;
        });
        console.log(`Successfully fetched ${posts.length} user posts.`);
        return posts;
    } catch (error) {
        console.error("Error fetching posts:", error);
        if ((error as any).code === 'permission-denied') {
             const permissionError = new FirestorePermissionError({
                path: postsCollection.path,
                operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
        }
        return [];
    }
}


export async function createPost(db: Firestore, postData: Omit<Post, 'createdAt' | 'id'>) {
    const postsCollection = collection(db, 'posts');
    const dataToSave = {
        ...postData,
        createdAt: serverTimestamp(),
    };

     try {
        console.log("Creating new post in Firestore.");
        await addDoc(postsCollection, dataToSave);
        console.log("Successfully created new post.");
    } catch (serverError: any) {
        console.error("Error creating post:", serverError);
        if (serverError.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({
                path: postsCollection.path,
                operation: 'create',
                requestResourceData: dataToSave,
            });
            throw permissionError;
        } else {
            throw serverError;
        }
    }
}

    
