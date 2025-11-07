import Link from 'next/link';
import { Newspaper } from 'lucide-react';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" prefetch={false}>
      <Newspaper className="h-7 w-7 text-primary" />
      <span className="text-xl font-bold text-primary font-headline tracking-tight">
        Karnataka News Buzz
      </span>
    </Link>
  );
}
