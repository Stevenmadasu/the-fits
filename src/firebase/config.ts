// Firebase Configuration
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import 'firebase/compat/auth'; // compat side-effect forces registration
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'AIzaSyAylllF5QE9TjIkWyHzN1pAlOr_RVFwN5Y',
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'thefits-e4cdc.firebaseapp.com',
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'thefits-e4cdc',
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'thefits-e4cdc.firebasestorage.app',
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '60546726282',
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '1:60546726282:web:1a543e27c391f26326f073',
};

// Initialize Firebase
let app: any;
let auth: any;
let db: any;
let storage: any;
let functions: any;

// Initialize Firebase
app = initializeApp(firebaseConfig);

// Initialize Auth
// Note: In RN with Expo, getAuth often picks up the right persistence automatically if installed.
// If not, we will add setPersistence explicitly later.
auth = getAuth(app);

// Initialize Firestore
db = getFirestore(app);

// Initialize Storage
storage = getStorage(app);

// Initialize Cloud Functions
functions = getFunctions(app);

export { auth, db, storage, functions };
export default app;
