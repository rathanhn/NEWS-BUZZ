"use client";

import type { Article } from '@/lib/types';
import { ArticleCard } from '@/components/ArticleCard';

export function IndiaNewsTab({ initialArticles }: { initialArticles: Article[] }) {
  const topStory = initialArticles.length > 0 ? initialArticles[0] : null;
  const otherArticles = initialArticles.length > 0 ? initialArticles.slice(1) : [];

  return (
    <div className="space-y-8 mt-6">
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
            {otherArticles.length > 0 ? (
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {otherArticles.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                ))}
                </div>
            ) : (
                <p>No articles found.</p>
            )}
          </section>
        </>
    </div>
  )
}
