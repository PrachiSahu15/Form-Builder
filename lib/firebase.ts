import { initializeApp, getApps, getApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

export const isFirebaseConfigured = typeof window !== 'undefined' && Object.values(firebaseConfig).every(Boolean)

let app = undefined
let db = undefined
let auth = undefined

if (typeof window !== 'undefined') {
  console.log('Firebase config loaded on client', { valid: isFirebaseConfigured })

  if (!isFirebaseConfigured) {
    console.warn('Firebase config is incomplete. Please set NEXT_PUBLIC_FIREBASE_* environment variables.')
  } else {
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp()
    db = getFirestore(app)
    auth = getAuth(app)
  }
}

export { db, auth }