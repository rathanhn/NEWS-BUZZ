"use client";

import { useState, useTransition, useEffect } from 'react';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CreatePostDialog } from './CreatePostDialog';
import { useUser, useFirestore } from '@/firebase';
import type { Post } from '@/lib/types';
import { Badge } from '../ui/badge';
import { MapPin } from 'lucide-react';
import { Spinner } from '../ui/spinner';
import { collection, getDocs, orderBy, query, Firestore } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


async function getPosts(db: Firestore): Promise<Post[]> {
    const postsCollection = collection(db, 'posts');
    const q = query(postsCollection, orderBy('createdAt', 'desc'));
    
    try {
        const querySnapshot = await getDocs(q);
        const posts: Post[] = querySnapshot.docs.map(doc => {
            const data = doc.data();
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
                createdAt: (data.createdAt?.toDate() ?? new Date()).toISOString(),
            };
        });
        return posts;
    } catch (error) {
        console.error("Error fetching posts:", error);
        if (error instanceof Error && error.message.includes('permission-denied')) {
             errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: 'posts',
                operation: 'list',
             }));
        }
        return [];
    }
}


function PostCard({ post }: { post: Post }) {
  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const createdAtDate = new Date(post.createdAt);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start gap-4 space-y-0">
        <Avatar className="h-10 w-10 border">
          <AvatarImage src={post.authorPhotoURL || ''} alt={post.authorName} />
          <AvatarFallback>{getInitials(post.authorName)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{post.title}</h3>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">{post.authorName}</p>
            <span>&middot;</span>
            <p>{formatDistanceToNow(createdAtDate, { addSuffix: true })}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {post.imageUrl && (
          <div className="relative aspect-video w-full overflow-hidden rounded-lg">
            <Image 
              src={post.imageUrl}
              alt={post.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
        )}
        <p className="whitespace-pre-wrap text-sm text-foreground/90">{post.description}</p>
      </CardContent>
       <CardFooter className="flex justify-between items-center text-xs text-muted-foreground">
          <Badge variant="secondary">{post.category}</Badge>
          <div className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            <span>{post.location}</span>
          </div>
        </CardFooter>
    </Card>
  );
}

export function UserFeedTab() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const refreshPosts = () => {
    if (!firestore) return;
    startTransition(async () => {
        const newPosts = await getPosts(firestore);
        setPosts(newPosts);
    });
  }

  useEffect(() => {
    if (firestore) {
      refreshPosts();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firestore]);


  const handlePostCreated = () => {
    setDialogOpen(false);
    refreshPosts();
  }

  return (
    <div className="space-y-6 mt-6 max-w-3xl mx-auto">
      <div className="flex justify-end">
        {user ? (
          <Button onClick={() => setDialogOpen(true)}>Create Post</Button>
        ) : (
          <p className="text-sm text-muted-foreground">Log in to create a post.</p>
        )}
      </div>

      <div className="space-y-6">
        {isPending ? (
          <div className="flex justify-center p-8"><Spinner /></div>
        ) : posts.length > 0 ? (
          posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))
        ) : (
          <div className="text-center py-16">
            <h2 className="text-2xl font-semibold">No Posts Yet</h2>
            <p className="text-muted-foreground mt-2">
              Be the first to share something with the community!
            </p>
          </div>
        )}
      </div>

      {user && (
        <CreatePostDialog
          user={user}
          isOpen={isDialogOpen}
          onOpenChange={setDialogOpen}
          onPostCreated={handlePostCreated}
        />
      )}
    </div>
  );
}
