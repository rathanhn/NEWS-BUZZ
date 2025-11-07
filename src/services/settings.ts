'use server';

import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { SiteSettings } from '@/lib/types';
import { unstable_cache as cache } from 'next/cache';
import { karnatakaDistricts } from '@/lib/karnataka-districts';

export const getSettings = cache(
  async (): Promise<SiteSettings> => {
    try {
      const settingsDocRef = doc(db, 'settings', 'global');
      const docSnap = await getDoc(settingsDocRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        // Ensure default values are present if they are missing from Firestore
        return {
          maintenanceMode: data.maintenanceMode ?? false,
          siteTitle: data.siteTitle ?? 'Karnataka News Buzz',
          adminContact: data.adminContact ?? '',
          postCategories: data.postCategories ?? ['General', 'Events', 'Traffic', 'Local News', 'Politics', 'Technology'],
          districts: data.districts ?? karnatakaDistricts.filter(d => d !== "All"),
        };
      } else {
        // Return default settings if the document doesn't exist
        return {
          maintenanceMode: false,
          siteTitle: 'Karnataka News Buzz',
          adminContact: '',
          postCategories: ['General', 'Events', 'Traffic', 'Local News', 'Politics', 'Technology'],
          districts: karnatakaDistricts.filter(d => d !== "All"),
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
        districts: karnatakaDistricts.filter(d => d !== "All"),
      };
    }
  },
  ['site_settings'],
  {
    revalidate: 60, // Revalidate every 60 seconds
  }
);
