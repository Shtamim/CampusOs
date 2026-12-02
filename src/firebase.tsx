import { initializeApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";
import { getAnalytics, Analytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID 
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let analytics: Analytics | null = null;

try {
  // Main app initialization
  app = initializeApp(firebaseConfig);

  // Type guard: Only initialize child services if 'app' is successfully initialized
  if (app) {
    try {
      auth = getAuth(app);
    } catch (authError) {
      console.error("Firebase Auth failed to initialize: ", authError);
    }

    try {
      db = getFirestore(app);
    } catch (firestoreError) {
      console.error("Cloud Firestore failed to initialize: ", firestoreError);
    }

    // Initialize Analytics safely (Browser only)
    if (typeof window !== "undefined") {
      try {
        analytics = getAnalytics(app);
      } catch (analyticsError) {
        console.error("Firebase Analytics failed to initialize: ", analyticsError);
      }
    }
  }

} catch (initError) {
  console.error("Firebase SDK failed to initialize entirely: ", initError);
}

// Export all initialized services safely
export { app, auth, db, analytics };

