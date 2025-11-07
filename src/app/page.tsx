import { getHomepageFeed } from '@/services/articles';
import { ArticleCard } from '@/components/ArticleCard';
import { Badge } from '@/components/ui/badge';

export default async function Home() {
  const articles = await getHomepageFeed();
  const topStory = articles.shift();

  return (
    <div className="container mx-auto px-4 py-8">
      {topStory && (
        <section className="mb-12">
           <h2 className="mb-4 text-3xl font-bold tracking-tight text-primary font-headline md:text-4xl flex items-center gap-4">
            Top Story
            <Badge variant="outline" className="border-accent text-accent font-bold">New</Badge>
          </h2>
          <ArticleCard article={topStory} isTopStory />
        </section>
      )}

      <section>
        <h2 className="mb-6 text-3xl font-bold tracking-tight font-headline">Latest News</h2>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </section>
    </div>
  );
}
