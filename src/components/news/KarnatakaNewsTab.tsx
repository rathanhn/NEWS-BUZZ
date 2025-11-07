'use client';

import { useState, useEffect, useTransition } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getHomepageFeed, getPosts } from '@/services/articles';
import type { Article } from '@/lib/types';
import { ArticleCard } from '@/components/ArticleCard';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '../ui/button';
import { getSettings } from '@/services/settings';

export function KarnatakaNewsTab({ initialArticles }: { initialArticles: Article[] }) {
  const [district, setDistrict] = useState('Karnataka');
  const [articles, setArticles] = useState(initialArticles);
  const [nextPage, setNextPage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [districts, setDistricts] = useState<string[]>(['Karnataka']);

  useEffect(() => {
    async function fetchDistricts() {
      try {
        const settings = await getSettings();
        setDistricts(['Karnataka', ...(settings.districts || [])]);
      } catch (error) {
        console.error('Failed to fetch districts for tab', error);
      }
    }
    fetchDistricts();
  }, []);

  const fetchArticles = (query: string, page?: string) => {
    startTransition(async () => {
      const { articles: newArticles, nextPage: newNextPage } = await getHomepageFeed({ query, page });
      setArticles(prev => (page ? [...prev, ...newArticles] : newArticles));
      setNextPage(newNextPage || null);
    });
  };

  useEffect(() => {
    const query = district;
    fetchArticles(query);
  }, [district]);

  const handleLoadMore = () => {
    if (nextPage) {
      setIsLoadingMore(true);
      const query = district;
      startTransition(async () => {
        const { articles: newArticles, nextPage: newNextPage } = await getHomepageFeed({ query, page: nextPage });
        setArticles(prev => [...prev, ...newArticles]);
        setNextPage(newNextPage || null);
        setIsLoadingMore(false);
      });
    }
  };

  const topStory = articles.length > 0 ? articles[0] : null;
  const otherArticles = articles.length > 0 ? articles.slice(1) : [];

  return (
    <div className="space-y-8 mt-6">
      <div className="flex justify-end">
        <Select onValueChange={setDistrict} defaultValue={district}>
          <SelectTrigger className="w-[280px]">
            <SelectValue placeholder="Select a district" />
          </SelectTrigger>
          <SelectContent>
            {districts.map(d => (
              <SelectItem key={d} value={d}>
                {d === 'Karnataka' ? 'All Karnataka' : d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isPending && articles.length === 0 ? (
        <div className="flex justify-center items-center h-96">
          <Spinner className="h-12 w-12" />
        </div>
      ) : (
        <>
          {topStory && (
            <section className="mb-12">
              <h2 className="mb-4 text-3xl font-bold tracking-tight text-primary font-headline md:text-4xl">
                Top Story
              </h2>
              <ArticleCard article={topStory} isTopStory />
            </section>
          )}

          <section>
            <h2 className="mb-6 text-3xl font-bold tracking-tight font-headline">Latest News</h2>
            {otherArticles.length > 0 ? (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {otherArticles.map(article => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            ) : (
              <p>No articles found for {district}.</p>
            )}
          </section>

          {nextPage && (
            <div className="text-center">
              <Button onClick={handleLoadMore} disabled={isLoadingMore}>
                {isLoadingMore && <Spinner className="mr-2 h-4 w-4" />}
                Load More
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
