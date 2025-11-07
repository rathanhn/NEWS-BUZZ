'use client';

import { initializeFirebase } from './';
import { FirebaseProvider } from './provider';
import { UserProvider } from './auth/use-user';
import React from 'react';

// This is a client-only component that will be rendered in a server component.
// We are using this to make sure that the firebase instance is only created once.
let firebasePromise: ReturnType<typeof initializeFirebase> | null = null;
const getFirebase = () => {
  if (!firebasePromise) {
    firebasePromise = initializeFirebase();
  }
  return firebasePromise;
};

// This is the provider that will be used in the root layout.
// It will make sure that the firebase instance is only created once.
// It will also provide the firebase instance to all the children components.
export function FirebaseClientProvider({ children }: React.PropsWithChildren) {
  const firebase = getFirebase();
  return (
    <FirebaseProvider {...firebase}>
        {children}
    </FirebaseProvider>
  );
}
