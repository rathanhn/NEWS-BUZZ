'use client';

import { useState, useRef, useEffect } from 'react';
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { useToast } from '@/hooks/use-toast';
import type { UserProfile } from '@/lib/types';
import { createPost } from '@/services/articles';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { uploadToCloudinary } from '@/lib/utils';
import { Upload } from 'lucide-react';
import { getSettings } from '@/services/settings';
import { useFirestore } from '@/firebase';

const postSchema = z.object({
  title: z.string().min(5, { message: 'Title must be at least 5 characters.' }),
  description: z
    .string()
    .min(10, { message: 'Post must be at least 10 characters.' })
    .max(2000, { message: 'Post cannot exceed 2000 characters.' }),
  category: z.string().min(1, { message: 'Please select a category.' }),
  location: z.string().min(1, { message: 'Please select a location.' }),
  image: z.instanceof(File).optional(),
});

interface CreatePostDialogProps {
  user: UserProfile;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onPostCreated: () => void;
}

export function CreatePostDialog({ user, isOpen, onOpenChange, onPostCreated }: CreatePostDialogProps) {
  const firestore = useFirestore();
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [postCategories, setPostCategories] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [loadingSettings, setLoadingSettings] = useState(true);

  const form = useForm<z.infer<typeof postSchema>>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: '',
      description: '',
      category: '',
      location: '',
    },
  });

  useEffect(() => {
    async function fetchSettings() {
      if (isOpen) {
        setLoadingSettings(true);
        try {
          const settings = await getSettings();
          setPostCategories(settings.postCategories || []);
          setDistricts(settings.districts || []);
          if (settings.postCategories && settings.postCategories.length > 0) {
            form.setValue('category', settings.postCategories[0]);
          }
          if (settings.districts && settings.districts.length > 0) {
             form.setValue('location', settings.districts[0]);
          }
        } catch (error) {
          console.error('Failed to fetch post settings', error);
        } finally {
          setLoadingSettings(false);
        }
      }
    }
    fetchSettings();
  }, [isOpen, form]);

  async function onSubmit(values: z.infer<typeof postSchema>) {
    if (!firestore) return;
    setIsLoading(true);
    try {
      let imageUrl: string | null = null;
      if (values.image) {
        imageUrl = await uploadToCloudinary(values.image);
      }

      await createPost(firestore, {
        authorId: user.uid,
        authorName: user.displayName || 'Anonymous',
        authorPhotoURL: user.photoURL,
        title: values.title,
        description: values.description,
        category: values.category,
        location: values.location,
        imageUrl: imageUrl,
        imagePath: '', // Keeping this as per your data structure, can be enhanced later
      });

      toast({
        title: 'Success!',
        description: 'Your post has been submitted.',
      });
      form.reset();
      setFileName(null);
      onPostCreated();
    } catch (error) {
      if (error instanceof FirestorePermissionError) {
        errorEmitter.emit('permission-error', error);
      } else {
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

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('image', file);
      setFileName(file.name);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={open => {
        if (!open) {
          form.reset();
          setFileName(null);
        }
        onOpenChange(open);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create a New Post</DialogTitle>
          <DialogDescription>Share your news or thoughts with the community.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter a catchy title for your post" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="What's happening in your area? Provide all the details."
                      className="resize-none"
                      rows={6}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl>
                        <SelectTrigger disabled={loadingSettings}>
                          <SelectValue placeholder={loadingSettings ? 'Loading...' : 'Select a category'} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {postCategories.map(d => (
                          <SelectItem key={d} value={d}>
                            {d}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location (District)</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl>
                        <SelectTrigger disabled={loadingSettings}>
                          <SelectValue placeholder={loadingSettings ? 'Loading...' : 'Select a district'} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {districts.map(d => (
                          <SelectItem key={d} value={d}>
                            {d}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormItem>
              <FormLabel>Image (Optional)</FormLabel>
              <FormControl>
                <div>
                  <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Image
                  </Button>
                  <Input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleFileChange}
                    accept="image/png, image/jpeg, image/gif"
                  />
                  {fileName && <p className="text-sm text-muted-foreground mt-2">{fileName}</p>}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading || !firestore}>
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
