import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getFirebaseConfig } from './config';

// Re-export the hooks and providers
export { FirebaseClientProvider } from './client-provider';
export { FirebaseProvider } from './provider';
export { useUser } from './auth/use-user';
export { useAuth, useFirebaseApp, useFirestore, useFirebase } from './provider';

// We are defining a function that will initialize firebase and return the services.
// This function will be used in the client-provider.tsx file to make sure that
// firebase is only initialized once.
export function initializeFirebase(): {
  firebaseApp: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
} {
  const firebaseApp = !getApps().length
    ? initializeApp(getFirebaseConfig())
    : getApp();
  const auth = getAuth(firebaseApp);
  const firestore = getFirestore(firebaseApp);

  return { firebaseApp, auth, firestore };
}
