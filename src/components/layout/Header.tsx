import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { SearchBar } from '@/components/SearchBar';
import { UserAuth } from '@/components/auth/UserAuth';
import { Button } from '../ui/button';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Logo />
        <nav className="hidden md:flex md:items-center md:gap-4 lg:gap-6 mx-6">
          <Button variant="ghost" asChild>
            <Link href="/" className="text-sm font-medium transition-colors hover:text-primary">
              Home
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/search?q=Politics" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
              Politics
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/search?q=Technology" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
              Technology
            </Link>
          </Button>
           <Button variant="ghost" asChild>
            <Link href="/search?q=Business" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
              Business
            </Link>
          </Button>
        </nav>
        <div className="flex flex-1 items-center justify-end gap-4">
            <SearchBar />
            <UserAuth />
        </div>
      </div>
    </header>
  );
}
