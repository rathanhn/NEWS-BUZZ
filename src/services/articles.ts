
'use server';

import type { Article, Post } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { collection, query, orderBy, getDocs, type Firestore, addDoc, serverTimestamp } from "firebase/firestore";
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
  if (!apiKey || apiKey === 'YOUR_API_KEY' || apiKey.includes("b567b0db06cc4e85a75984eaf49f1db7")) { // Previous failing key
    console.warn('Newsdata.io API key is not configured or is invalid. Please add a valid NEXT_PUBLIC_NEWSDATA_API_KEY to your .env file.');
    return { articles: [], nextPage: null };
  }
  let url = `https://newsdata.io/api/1/news?apikey=${apiKey}&q=${encodeURIComponent(query)}&country=in&language=en&image=1`;
  if (page) {
    url += `&page=${page}`;
  }
    console.log(`[LOG] Fetching articles from URL: ${url}`);

  try {
    const res = await fetch(url, { cache: 'no-store' });
    const rawData = await res.json();
    console.log('[LOG] Raw API Response:', JSON.stringify(rawData, null, 2));

    if (!res.ok) {
        console.error(`[ERROR] Newsdata API request failed with status ${res.status}:`, rawData);
        throw new Error(`Newsdata API error: ${rawData?.results?.message || 'An error occurred'}`);
    }
    
    const articles = (rawData.results || []).map((item: any, index: number): Article => {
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
    }).filter((article: Article) => article.title && article.title !== '[Removed]');

    console.log(`[LOG] Mapped ${articles.length} articles.`);
    const nextPageToken = rawData.nextPage || null;
    console.log(`[LOG] Next page token: ${nextPageToken}`);

    return { articles, nextPage: nextPageToken };
  } catch (error) {
    console.error("[ERROR] Failed to fetch from Newsdata.io:", error);
    return { articles: [], nextPage: null };
  }
}

async function getExternalArticles(query: string, page?: string): Promise<FeedResponse> {
    const newsDataResult = await fetchFromNewsdata(query, page);
    console.log(`Found ${newsDataResult.articles.length} external articles for query "${query}".`);
    return newsDataResult;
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
  // Use internal articles as a reliable fallback/base
  const internal = await getFirestoreArticles();
  
  // Fetch external articles, but don't let them block the response
  const externalResponse = await getExternalArticles(query, page);

  // Always show internal articles on the first page, prepend them.
  const combined = page ? externalResponse.articles : [...internal, ...externalResponse.articles];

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
            // This is the correct way to serialize the timestamp
            const createdAt = (data.createdAt?.toDate() ?? new Date()).toISOString();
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
                createdAt: createdAt,
            };
        });
        console.log(`Successfully fetched ${posts.length} user posts.`);
        return posts;
    } catch (error) {
        console.error("Error fetching posts:", error);
        if (error instanceof Error && error.message.includes('permission-denied')) {
             errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: 'posts',
                operation: 'list',
             }));
        }
        // Always return an array to prevent crashes
        return [];
    }
}
    
export async function createPost(db: Firestore, postData: Omit<Post, 'id' | 'createdAt'>) {
  const postsCollection = collection(db, 'posts');
  
  const dataToSave = {
      ...postData,
      createdAt: serverTimestamp()
  };

  return addDoc(postsCollection, dataToSave)
    .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: 'posts',
            operation: 'create',
            requestResourceData: dataToSave,
        });

        errorEmitter.emit('permission-error', permissionError);
        // Also re-throw the original error so the caller knows something went wrong.
        throw serverError;
    });
}

