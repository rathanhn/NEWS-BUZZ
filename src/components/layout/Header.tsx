'use client';
import { Logo } from '@/components/Logo';
import { SearchBar } from '@/components/SearchBar';
import { UserAuth } from '@/components/auth/UserAuth';
import { ThemeToggle } from '@/components/ThemeToggle';
import { SidebarTrigger } from '../ui/sidebar';

interface HeaderProps {
  isAdmin?: boolean;
}

export function Header({ isAdmin = false }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center px-4">
        {isAdmin ? (
            <div className="flex items-center gap-2">
                <SidebarTrigger className="md:hidden"/>
                <h1 className="text-lg font-semibold hidden md:block">Admin Panel</h1>
            </div>
        ) : (
            <div className='hidden md:block'>
                <Logo />
            </div>
        )}

        <div className="flex flex-1 items-center justify-end gap-4">
            {!isAdmin && <SearchBar />}
            <ThemeToggle />
            <UserAuth />
        </div>
      </div>
    </header>
  );
}
