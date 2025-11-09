'use client';

import { useEffect, useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import {
  arrayRemove,
  arrayUnion,
  doc,
  getDoc,
  updateDoc,
} from 'firebase/firestore';
import { Spinner } from '@/components/ui/spinner';
import { X } from 'lucide-react';
import { useFirestore } from '@/firebase';

export default function AdminCategoriesPage() {
  const firestore = useFirestore();
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!firestore) return;

    async function fetchCategories() {
      const settingsDocRef = doc(firestore, 'settings', 'global');
      try {
        const docSnap = await getDoc(settingsDocRef);
        if (docSnap.exists()) {
          setCategories(docSnap.data().postCategories || []);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not fetch categories.',
        });
      } finally {
        setLoading(false);
      }
    }
    fetchCategories();
  }, [firestore, toast]);

  const handleAddCategory = async () => {
    if (!firestore) return;
    const settingsDocRef = doc(firestore, 'settings', 'global');

    if (!newCategory.trim()) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Category name cannot be empty.',
      });
      return;
    }
    setIsUpdating(true);
    try {
      await updateDoc(settingsDocRef, {
        postCategories: arrayUnion(newCategory.trim()),
      });
      setCategories([...categories, newCategory.trim()]);
      setNewCategory('');
      toast({
        title: 'Success',
        description: 'Category added successfully.',
      });
    } catch (error) {
      console.error('Error adding category:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not add category.',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteCategory = async (categoryToDelete: string) => {
    if (!firestore) return;
    const settingsDocRef = doc(firestore, 'settings', 'global');
    setIsUpdating(true);
    try {
      await updateDoc(settingsDocRef, {
        postCategories: arrayRemove(categoryToDelete),
      });
      setCategories(categories.filter((cat) => cat !== categoryToDelete));
      toast({
        title: 'Success',
        description: 'Category deleted successfully.',
      });
    } catch (error) {
      console.error('Error deleting category:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not delete category.',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Category Management</CardTitle>
        <CardDescription>
          Add, edit, or delete news and post categories.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <Spinner />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex w-full max-w-sm items-center space-x-2">
              <Input
                type="text"
                placeholder="New category name"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                disabled={isUpdating}
              />
              <Button onClick={handleAddCategory} disabled={isUpdating || !firestore}>
                {isUpdating ? <Spinner /> : 'Add'}
              </Button>
            </div>

            <div className="space-y-2">
                <h4 className="font-medium">Existing Categories</h4>
                <div className="flex flex-wrap gap-2">
                    {categories.length > 0 ? (
                        categories.map((cat) => (
                            <div key={cat} className="flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                                <span>{cat}</span>
                                <button onClick={() => handleDeleteCategory(cat)} disabled={isUpdating} className="rounded-full text-muted-foreground hover:text-foreground">
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-muted-foreground">No categories found.</p>
                    )}
                </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
