import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

/**
 * FIREBASE CONFIGURATION:
 * Values updated with your live project credentials.
 */
const firebaseConfig = {
  apiKey: "AIzaSyCAs7NehnYfr3Tz0iUAuZlAWX4B6fRzPWg",
  authDomain: "studio-4579168944-971c5.firebaseapp.com",
  projectId: "studio-4579168944-971c5",
  storageBucket: "studio-4579168944-971c5.firebasestorage.app",
  messagingSenderId: "609600145186",
  appId: "1:609600145186:web:d22eccddbd6ba92883477b"
};

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

auth = getAuth(app);
db = getFirestore(app);

export { app, auth, db };
