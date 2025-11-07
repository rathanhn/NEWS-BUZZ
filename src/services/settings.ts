'use server';

import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { SiteSettings } from '@/lib/types';
import { unstable_cache as cache } from 'next/cache';

export const getSettings = cache(
  async (): Promise<SiteSettings> => {
    try {
      const settingsDocRef = doc(db, 'settings', 'global');
      const docSnap = await getDoc(settingsDocRef);

      if (docSnap.exists()) {
        return docSnap.data() as SiteSettings;
      } else {
        // Return default settings if the document doesn't exist
        return {
          maintenanceMode: false,
          siteTitle: 'Karnataka News Buzz',
          adminContact: '',
          postCategories: ['General', 'Events', 'Traffic', 'Local News', 'Politics', 'Technology'],
        };
      }
    } catch (error) {
      console.error('Error fetching site settings:', error);
      // Return default settings in case of an error
      return {
        maintenanceMode: false,
        siteTitle: 'Karnataka News Buzz',
        adminContact: '',
        postCategories: ['General', 'Events', 'Traffic', 'Local News', 'Politics', 'Technology'],
      };
    }
  },
  ['site_settings'],
  {
    revalidate: 60, // Revalidate every 60 seconds
  }
);
