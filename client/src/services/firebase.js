import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyAf5iT3q4gvSUBxMNnsLNnxHjIuHID3j6s",
  authDomain: "fundamental-analysis-57dd1.firebaseapp.com",
  projectId: "fundamental-analysis-57dd1",
  storageBucket: "fundamental-analysis-57dd1.firebasestorage.app",
  messagingSenderId: "1027020620399",
  appId: "1:1027020620399:web:c84199ab68728f2b7f039a",
  measurementId: "G-G3T2NL6P38",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

let analytics = null;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

export { app, auth, db, googleProvider, analytics };
