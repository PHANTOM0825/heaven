import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  signInAnonymously,
  signOut
} from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDC6Hzn03WH4s0OJzGtgO_pzYflvZMwAkc",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "mental-wellness-e2a4f.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "mental-wellness-e2a4f",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "mental-wellness-e2a4f.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "794714138941",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:794714138941:web:48f5f5a1504193a05e3d54",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-X4PRDSQYXD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Auth Providers
const googleProvider = new GoogleAuthProvider();

// Auth Helpers
export const logInWithEmail = (email, password) => {
  return signInWithEmailAndPassword(auth, email, password);
};

export const signUpWithEmail = (email, password) => {
  return createUserWithEmailAndPassword(auth, email, password);
};

export const logInWithGoogle = () => {
  return signInWithPopup(auth, googleProvider);
};

export const logInAsGuest = () => {
  return signInAnonymously(auth);
};

export const logOut = () => {
  return signOut(auth);
};
