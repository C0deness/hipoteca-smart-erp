import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCAtMOJ0cB4FCmWRiXHgi5_pIQDLl77ZZ0',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'hipoteca-smart-id.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'hipoteca-smart-id',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:613576516001:web:f6fc824415528df1366be0',
}

export function getFirebaseApp(): FirebaseApp {
  return getApps()[0] ?? initializeApp(firebaseConfig)
}

export const firebaseAuth = () => getAuth(getFirebaseApp())
export const googleProvider = new GoogleAuthProvider()


