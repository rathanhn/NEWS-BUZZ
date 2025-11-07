import { Timestamp } from "firebase/firestore";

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
  role?: 'admin' | 'user';
  createdAt?: Timestamp | Date;
}

export interface Post {
  id?: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string | null;
  title: string;
  description: string;
  category: string;
  location: string;
  imageUrl: string | null;
  imagePath: string;
  createdAt: string; // ISO string
}

export interface SiteSettings {
  maintenanceMode: boolean;
  siteTitle: string;
  adminContact: string;
  postCategories?: string[];
  districts?: string[];
}
