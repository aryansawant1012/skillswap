import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCmIVmZ3Dqe6UmuAW9cTbgPHSZejUeFO08",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "aryan-ed59d.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "aryan-ed59d",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "aryan-ed59d.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "565980306733",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:565980306733:web:51589d6cb9791d7754c7a4",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-VJWXBE6HWQ"
};

// Initialize Firebase safely (avoid multiple initializations)
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Analytics (browser only, handles SSR / test environment safely)
export let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

// Firebase Cloud Storage
export const storage = getStorage(app);

/**
 * Upload a file to Firebase Storage and retrieve the public download URL
 * @param file The File object (image, PDF, resume, etc.)
 * @param folder Path prefix (e.g. 'avatars', 'resumes', 'resources', 'certificates')
 * @returns Promise<string> Public download URL
 */
export const uploadFileToFirebase = async (file: File, folder = 'uploads'): Promise<string> => {
  const timestamp = Date.now();
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const storageRef = ref(storage, `${folder}/${timestamp}_${sanitizedName}`);
  
  const snapshot = await uploadBytes(storageRef, file);
  const downloadUrl = await getDownloadURL(snapshot.ref);
  return downloadUrl;
};

// Firebase Authentication
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

