export interface Article {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  source: string;
  url: string;
  publishedAt: string; // ISO string
  author?: string | null;
  category?: string | null;
  imageHint?: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface Post {
  id?: string;
  uid?: string; // Kept for potential future use
  authorId?: string;
  author: string; // Will be mapped from authorName
  authorName: string;
  authorPhotoURL: string | null;
  content: string; // Will be mapped from description
  description: string;
  title: string;
  createdAt: Date;
  category?: string;
  location?: string;
  imageUrl?: string | null;
}
