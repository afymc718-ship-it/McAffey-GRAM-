import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;
let storage: FirebaseStorage | undefined;

export async function getFirebase() {
  if (app && auth && db && storage) {
    return { app, auth, db, storage };
  }

  try {
    // @ts-ignore
    const configModule = await import('../firebase-applet-config.json').catch(() => null);
    const config = configModule?.default;

    if (!config) {
      throw new Error('FIREBASE_CONFIG_MISSING');
    }

    if (!getApps().length) {
      app = initializeApp(config);
    } else {
      app = getApps()[0];
    }

    auth = getAuth(app);
    db = getFirestore(app, config.firestoreDatabaseId);
    storage = getStorage(app);

    return { app, auth, db, storage };
  } catch (error) {
    console.warn('Firebase configuration not found. Please complete the setup in the UI.');
    throw new Error('FIREBASE_CONFIG_MISSING');
  }
}

// Named exports for convenience if they are definitely initialized (risky but common in this env)
// Better to use a hook or a context provider
