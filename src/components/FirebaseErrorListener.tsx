'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function FirebaseErrorListener() {
  useEffect(() => {
    const handleError = (error: FirestorePermissionError) => {
      // In a production environment, you might log this to a service like Sentry or LogRocket
      if (process.env.NODE_ENV === 'development') {
        // The Next.js dev overlay will pick this up and display it
        throw error;
      } else {
        console.error("A Firestore permission error occurred:", error.message);
      }
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, []);

  return null;
}
