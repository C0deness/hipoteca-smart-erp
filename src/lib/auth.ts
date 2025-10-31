import { signInWithPopup, signOut, onAuthStateChanged, type User } from 'firebase/auth'
import { firebaseAuth, googleProvider } from './firebase'

export async function signInWithGoogle(): Promise<User> {
  const auth = firebaseAuth()
  const cred = await signInWithPopup(auth, googleProvider)
  return cred.user
}

export async function signOutApp(): Promise<void> {
  const auth = firebaseAuth()
  await signOut(auth)
}

export async function getIdToken(forceRefresh = false): Promise<string | null> {
  const auth = firebaseAuth()
  const user = auth.currentUser
  if (user) return await user.getIdToken(forceRefresh)
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      unsub()
      resolve(u ? await u.getIdToken(forceRefresh) : null)
    })
  })
}


