import { Suspense } from 'react';
import { searchArticles } from '@/services/articles';
import { ArticleCard } from '@/components/ArticleCard';
import { Spinner } from '@/components/ui/spinner';

async function SearchResults({ query }: { query: string }) {
  const articles = await searchArticles(query);

  if (articles.length === 0) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-semibold">No Results Found</h2>
        <p className="text-muted-foreground mt-2">
          We couldn't find any articles matching your search for "{query}".
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
      {articles.map((article) => (
        <ArticleCard key={article.id} article={article} />
      ))}
    </div>
  );
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const query = typeof searchParams?.q === 'string' ? searchParams.q : '';

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold tracking-tight font-headline">
        Search Results {query && <span className="text-primary">for &quot;{query}&quot;</span>}
      </h1>
      <Suspense fallback={
        <div className="flex justify-center py-16">
          <Spinner className="h-12 w-12" />
        </div>
      }>
        <SearchResults query={query} />
      </Suspense>
    </div>
  );
}
