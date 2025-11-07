"use client";

import { useState, useTransition } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CreatePostDialog } from './CreatePostDialog';
import { useAuth } from '@/hooks/use-auth';
import type { Post } from '@/lib/types';
import { getPosts } from '@/services/articles';

function PostCard({ post }: { post: Post }) {
  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-4">
        <Avatar>
          <AvatarImage src={post.authorPhotoURL || ''} alt={post.authorName} />
          <AvatarFallback>{getInitials(post.authorName)}</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold">{post.authorName}</p>
          <p className="text-xs text-muted-foreground">
            {formatDistanceToNow(post.createdAt, { addSuffix: true })}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <CardTitle className="text-lg">{post.title}</CardTitle>
        <CardDescription className="whitespace-pre-wrap">{post.description}</CardDescription>
      </CardContent>
    </Card>
  );
}

export function UserFeedTab({ initialPosts }: { initialPosts: Post[] }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState(initialPosts);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const refreshPosts = () => {
    startTransition(async () => {
        const newPosts = await getPosts();
        setPosts(newPosts);
    });
  }

  const handlePostCreated = () => {
    setDialogOpen(false);
    refreshPosts();
  }

  return (
    <div className="space-y-6 mt-6">
      <div className="flex justify-end">
        {user ? (
          <Button onClick={() => setDialogOpen(true)}>Create Post</Button>
        ) : (
          <p className="text-sm text-muted-foreground">Log in to create a post.</p>
        )}
      </div>

      <div className="space-y-4">
        {posts.map(post => (
          <PostCard key={post.id} post={post} />
        ))}
        {posts.length === 0 && (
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
