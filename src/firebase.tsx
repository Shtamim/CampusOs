import { initializeApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "memoryforge-7b859.firebaseapp.com",
  projectId: "memoryforge-7b859",
  storageBucket: "memoryforge-7b859.firebasestorage.app",
  messagingSenderId: "397031416505",
  appId: "YOUR_APP_ID"
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

try {
  // Main app initialization
  app = initializeApp(firebaseConfig);

  // Safely initialize Auth
  try {
    auth = getAuth(app);
  } catch (authError) {
    console.error("Firebase Auth failed to initialize: ", authError);
  }

  // Safely initialize Firestore
  try {
    db = getFirestore(app);
  } catch (firestoreError) {
    console.error("Cloud Firestore failed to initialize: ", firestoreError);
  }

} catch (initError) {
  console.error("Firebase SDK failed to initialize entirely. Check your network or config: ", initError);
}

// Export variables which will either be initialized or null
export { app, auth, db };
