"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Spinner } from '@/components/ui/spinner';
import { useToast } from '@/hooks/use-toast';
import type { UserProfile } from '@/lib/types';
import { createPost } from '@/services/articles';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const postSchema = z.object({
  content: z.string().min(10, { message: 'Post must be at least 10 characters.' }).max(500, { message: 'Post cannot exceed 500 characters.' }),
});

interface CreatePostDialogProps {
  user: UserProfile;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onPostCreated: () => void;
}

export function CreatePostDialog({ user, isOpen, onOpenChange, onPostCreated }: CreatePostDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof postSchema>>({
    resolver: zodResolver(postSchema),
    defaultValues: { content: '' },
  });

  async function onSubmit(values: z.infer<typeof postSchema>) {
    setIsLoading(true);
    try {
      await createPost({
        uid: user.uid,
        author: user.displayName || 'Anonymous',
        authorPhotoURL: user.photoURL,
        content: values.content,
      });

      toast({
        title: 'Success!',
        description: 'Your post has been submitted.',
      });
      form.reset();
      onPostCreated();
    } catch (error) {
      if (error instanceof FirestorePermissionError) {
        // Emit the detailed error for the global listener to catch and display
        errorEmitter.emit('permission-error', error);
      } else {
        // Handle other types of errors with a generic toast
        toast({
          variant: 'destructive',
          title: 'Uh oh! Something went wrong.',
          description: (error as Error).message || 'Could not submit your post.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create a New Post</DialogTitle>
          <DialogDescription>Share your news or thoughts with the community.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Post</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="What's happening in your area?"
                      className="resize-none"
                      rows={5}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Spinner className="mr-2 h-4 w-4" />}
                Post
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
