'use server';

import { refineSearchQuery } from '@/ai/flows/ai-search-refinement';
import { redirect } from 'next/navigation';

export async function refineAndSearch(formData: FormData) {
  const query = formData.get('query') as string;
  if (!query) {
    return;
  }

  try {
    const { refinedQuery } = await refineSearchQuery({ query });
    redirect(`/search?q=${encodeURIComponent(refinedQuery)}`);
  } catch (error) {
    console.error("AI search refinement failed:", error);
    // Fallback to the original query if AI refinement fails
    redirect(`/search?q=${encodeURIComponent(query)}`);
  }
}
