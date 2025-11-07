"use client";

import { useState, useEffect, useTransition } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { karnatakaDistricts } from '@/lib/karnataka-districts';
import { getHomepageFeed } from '@/services/articles';
import type { Article } from '@/lib/types';
import { ArticleCard } from '@/components/ArticleCard';
import { Spinner } from '@/components/ui/spinner';

export function KarnatakaNewsTab({ initialArticles }: { initialArticles: Article[] }) {
  const [district, setDistrict] = useState("All");
  const [articles, setArticles] = useState(initialArticles);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    startTransition(async () => {
      const newArticles = await getHomepageFeed(district);
      setArticles(newArticles);
    });
  }, [district]);
  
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
            {karnatakaDistricts.map(d => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      {isPending ? (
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
                {otherArticles.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                ))}
                </div>
            ) : (
                <p>No articles found for {district}.</p>
            )}
          </section>
        </>
      )}
    </div>
  )
}
