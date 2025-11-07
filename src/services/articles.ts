'use server';

import type { Article, Post } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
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
  if (!apiKey) {
    console.warn('Newsdata.io API key not found.');
    return { articles: [], nextPage: null };
  }
  let url = `https://newsdata.io/api/1/latest?apikey=${apiKey}&qInTitle=${encodeURIComponent(query)}&country=in&language=en&image=1`;
  if (page) {
    url += `&page=${page}`;
  }

  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Newsdata API error: ${res.statusText}`);
    const data = await res.json();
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
    return { articles: [], nextPage: null };
  }
}


async function fetchFromGNews(query: string, page: number = 1): Promise<Article[]> {
  const apiKey = process.env.NEXT_PUBLIC_GNEWS_API_KEY;
  if (!apiKey) {
    console.warn('GNews API key not found.');
    return [];
  }
  
  let sanitizedQuery = query;
  if (query === 'Karnataka, Karnataka') {
    sanitizedQuery = 'Karnataka';
  }

  const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(sanitizedQuery)}&country=in&apikey=${apiKey}&page=${page}`;
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) {
      console.error(`GNews API request failed for URL: ${url}`);
      throw new Error(`GNews API error: ${res.statusText}`);
    }
    const data = await res.json();
    return (data.articles || []).map((item: any, index: number): Article => {
        const placeholder = PlaceHolderImages[(index + 4) % PlaceHolderImages.length];
        return ({
            id: `gnews-${item.title}-${Math.random()}`,
            title: item.title,
            description: item.description,
            imageUrl: item.image || placeholder.imageUrl,
            imageHint: placeholder.imageHint,
            source: item.source.name,
            url: item.url,
            publishedAt: new Date(item.publishedAt).toISOString(),
            author: 'External',
            category: 'General',
        });
    });
  } catch (error) {
    console.error("Failed to fetch from GNews:", error);
    return [];
  }
}


async function getExternalArticles(query: string, page?: string): Promise<FeedResponse> {
  // GNews uses integer pages, Newsdata uses tokens. For this demo, we'll primarily paginate Newsdata.
  // A more robust solution would handle both.
  const { articles: newsdata, nextPage } = await fetchFromNewsdata(query, page);
  let gnews: Article[] = [];
  if (!page) { // Only fetch GNews for the first page to keep it simple
    gnews = await fetchFromGNews(query);
  }

  return { articles: [...newsdata, ...gnews], nextPage };
}

// --- Combined Feed ---

function combineAndDeduplicate(allArticles: Article[]): Article[] {
  const uniqueArticles = new Map<string, Article>();
  allArticles.forEach(article => {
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
  const [internal, externalResponse] = await Promise.all([
    page ? Promise.resolve([]) : getFirestoreArticles(), // only include internal on first page
    getExternalArticles(query, page),
  ]);

  const combined = [...internal, ...externalResponse.articles];
  const deduplicated = combineAndDeduplicate(combined);
  
  deduplicated.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  return { articles: deduplicated.slice(0, 20), nextPage: externalResponse.nextPage };
}

export async function getIndiaFeed({ page }: { page?: string }): Promise<FeedResponse> {
    const query = "India";
    const [internal, externalResponse] = await Promise.all([
        page ? Promise.resolve([]) : getFirestoreArticles(),
        getExternalArticles(query, page),
      ]);
    
    const combined = [...internal, ...externalResponse.articles];
    const deduplicated = combineAndDeduplicate(combined);
    deduplicated.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    return { articles: deduplicated.slice(0, 20), nextPage: externalResponse.nextPage };
}

export async function searchArticles(query: string): Promise<Article[]> {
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

  return deduplicated.slice(0, 30);
}

// --- User Posts ---
export async function getPosts(): Promise<Post[]> {
    const postsCollection = collection(db, 'posts');
    const q = query(postsCollection, orderBy('createdAt', 'desc'));
    
    try {
        const querySnapshot = await getDocs(q);
        const posts = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt.toDate(),
            } as Post;
        });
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


export async function createPost(postData: Omit<Post, 'createdAt' | 'id'>) {
    const postsCollection = collection(db, 'posts');
    const dataToSave = {
        ...postData,
        createdAt: serverTimestamp(),
    };

     try {
        await addDoc(postsCollection, dataToSave);
    } catch (serverError: any) {
        if (serverError.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({
                path: postsCollection.path,
                operation: 'create',
                requestResourceData: dataToSave,
            });
            throw permissionError;
        } else {
            // For other server-side errors, just re-throw them
            throw serverError;
        }
    }
}
