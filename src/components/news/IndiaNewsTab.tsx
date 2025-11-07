"use client";

import { useState, useTransition, useEffect } from 'react';
import type { Article } from '@/lib/types';
import { ArticleCard } from '@/components/ArticleCard';
import { getIndiaFeed } from '@/services/articles';
import { Button } from '../ui/button';
import { Spinner } from '../ui/spinner';

export function IndiaNewsTab() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [nextPage, setNextPage] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    startTransition(async () => {
      const { articles: newArticles, nextPage: newNextPage } = await getIndiaFeed({});
      setArticles(newArticles);
      setNextPage(newNextPage || null);
    });
  }, []);

  const handleLoadMore = () => {
    if (nextPage) {
      setIsLoadingMore(true);
      startTransition(async () => {
        const { articles: newArticles, nextPage: newNextPage } = await getIndiaFeed({ page: nextPage });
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
        {isPending && articles.length === 0 ? (
             <div className="flex justify-center items-center h-96">
                <Spinner className="h-12 w-12" />
            </div>
        ) : (
        <>
          {topStory && (
            <section className="mb-12">
              <h2 className="mb-4 text-3xl font-bold tracking-tight text-primary font-headline md:text-4xl">
                Top Story in India
              </h2>
              <ArticleCard article={topStory} isTopStory />
            </section>
          )}

          <section>
            <h2 className="mb-6 text-3xl font-bold tracking-tight font-headline">More India News</h2>
            {articles.length === 0 && !isPending ? (
                 <div className="text-center py-16">
                    <h2 className="text-2xl font-semibold">No Articles Found</h2>
                    <p className="text-muted-foreground mt-2">
                        Could not fetch news for India. This may be due to API rate limits. Your own internal articles will still appear if available.
                    </p>
                </div>
            ) : otherArticles.length > 0 ? (
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {otherArticles.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                ))}
                </div>
            ) : (
                !isPending && <p>No more articles found.</p>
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
  )
}
