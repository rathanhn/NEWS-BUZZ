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
    uid: string;
    author: string;
    authorPhotoURL: string | null;
    content: string;
    createdAt: Date;
}
