'use client';

import { refineAndSearch } from '@/app/actions';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';
import { useFormStatus } from 'react-dom';
import { Spinner } from './ui/spinner';

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" size="icon" variant="ghost" aria-label="Search" disabled={pending}>
      {pending ? <Spinner className="h-4 w-4" /> : <Search className="h-4 w-4" />}
    </Button>
  );
}

export function SearchBar() {
  return (
    <form action={refineAndSearch} className="relative w-full max-w-sm">
      <Input
        type="search"
        name="query"
        placeholder="Search news..."
        className="h-9 pr-10"
      />
      <div className="absolute inset-y-0 right-0 flex items-center">
        <SubmitButton />
      </div>
    </form>
  );
}
