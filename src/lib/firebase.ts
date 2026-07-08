import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { getFirestore, enableIndexedDbPersistence, collection, doc, getDoc, getDocs, addDoc, updateDoc, deleteDoc, query, where, orderBy, limit, Timestamp, serverTimestamp } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDSwsHm7p__4Vx1W4IyN49c5Q-HUqHP1F4",
  authDomain: "gen-lang-client-0128833376.firebaseapp.com",
  projectId: "gen-lang-client-0128833376",
  storageBucket: "gen-lang-client-0128833376.firebasestorage.app",
  messagingSenderId: "348558107461",
  appId: "1:348558107461:web:a72c6edcb3101800dc942c"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app, "ai-studio-topzerosourcing-4ee5f09c-2a9e-48cd-91bc-27e29c7c1663");
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAILS = ["topzerosourcing@gmail.com", "admin@topzero.com"];
export const isAdmin = (email: string | null) => email !== null && ADMIN_EMAILS.includes(email);

export {
  collection, doc, getDoc, getDocs, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit, Timestamp, serverTimestamp,
  ref, uploadBytes, getDownloadURL, deleteObject,
  signInWithPopup, signOut, onAuthStateChanged
};

if (typeof window !== "undefined") {
  enableIndexedDbPersistence(db).catch(() => {});
}

// Operational Types for Standard Error Logging
export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

/**
 * Standard Firestore error handling utility required by security guidelines.
 * Collects diagnostic auth states and throws a well-structured JSON error.
 */
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error("Firestore Error Detailed Diagnostics:", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
