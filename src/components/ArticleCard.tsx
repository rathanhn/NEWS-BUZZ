import Link from 'next/link';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Article } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ExternalLink } from 'lucide-react';

interface ArticleCardProps {
  article: Article;
  isTopStory?: boolean;
}

export function ArticleCard({ article, isTopStory = false }: ArticleCardProps) {
  const timeAgo = formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true });

  const cardContent = (
    <>
      <div className={cn("relative w-full overflow-hidden", isTopStory ? "aspect-[16/9]" : "aspect-[16/10]")}>
        <Image
          src={article.imageUrl || 'https://picsum.photos/seed/fallback/800/600'}
          alt={article.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          data-ai-hint={article.imageHint}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      </div>
      <div className={cn("flex flex-col", isTopStory ? "p-6" : "")}>
        <CardHeader className={isTopStory ? "absolute bottom-0 left-0 text-white" : ""}>
          <CardTitle className={cn(
            'leading-tight',
            isTopStory ? 'text-2xl md:text-4xl' : 'text-lg group-hover:text-primary',
            isTopStory ? '' : 'p-4'
          )}>
            {article.title}
          </CardTitle>
        </CardHeader>
        {!isTopStory && article.description && (
          <CardContent className="flex-grow p-4">
            <p className="text-sm text-muted-foreground line-clamp-3">{article.description}</p>
          </CardContent>
        )}
        <CardFooter className="flex justify-between items-center text-xs text-muted-foreground p-4">
          <span className="font-medium">{article.source}</span>
          <span>{timeAgo}</span>
          {article.source !== 'Karnataka News Buzz' && <Badge variant="secondary">External</Badge>}
        </CardFooter>
      </div>
    </>
  );

  return (
    <Link href={article.url} target="_blank" rel="noopener noreferrer" className="group block">
      <Card className={cn(
        'overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 h-full flex flex-col',
        isTopStory ? 'relative' : ''
      )}>
        {cardContent}
      </Card>
    </Link>
  );
}
