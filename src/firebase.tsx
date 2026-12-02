import { initializeApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  Firestore,
} from "firebase/firestore";
import { getAnalytics, isSupported, Analytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let analytics: Analytics | null = null;

try {
  app = initializeApp(firebaseConfig);

  try {
    auth = getAuth(app);
  } catch (authError) {
    console.error("Firebase Auth failed to initialize: ", authError);
  }

  try {
    // Firestore with offline cache (IndexedDB), shared across tabs
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch (firestoreError) {
    console.error("Persistent Firestore failed, using default: ", firestoreError);
    try {
      db = getFirestore(app); // fallback without offline cache
    } catch (e) {
      console.error("Cloud Firestore failed to initialize: ", e);
    }
  }

  if (typeof window !== "undefined") {
    isSupported()
      .then((ok) => {
        if (ok && app) analytics = getAnalytics(app);
      })
      .catch((e) => console.error("Analytics failed to initialize: ", e));
  }
} catch (initError) {
  console.error("Firebase SDK failed to initialize entirely: ", initError);
}

export { app, auth, db, analytics };