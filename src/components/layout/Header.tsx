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
        <div className="flex flex-1 items-center justify-end gap-4">
            <SearchBar />
            <UserAuth />
        </div>
      </div>
    </header>
  );
}
