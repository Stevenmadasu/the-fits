// Firebase Authentication Functions
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    User,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './config';

export interface AuthUser {
    uid: string;
    email: string | null;
    displayName: string | null;
}

// Sign up new user
export const signUp = async (email: string, password: string, username: string): Promise<AuthUser> => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const { user } = userCredential;

    // Create user document in Firestore
    await setDoc(doc(db, 'users', user.uid), {
        id: user.uid,
        email: user.email,
        username,
        created_at: serverTimestamp(),
        last_login: serverTimestamp(),
        preferences: {
            style: [],
            fit: [],
            colors: [],
        },
    });

    return {
        uid: user.uid,
        email: user.email,
        displayName: username,
    };
};

// Sign in existing user
export const signIn = async (email: string, password: string): Promise<AuthUser> => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const { user } = userCredential;

    // Update last login
    await setDoc(
        doc(db, 'users', user.uid),
        { last_login: serverTimestamp() },
        { merge: true }
    );

    return {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
    };
};

// Sign out
export const signOut = async (): Promise<void> => {
    await firebaseSignOut(auth);
};

// Subscribe to auth state changes
export const subscribeToAuthChanges = (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, callback);
};
