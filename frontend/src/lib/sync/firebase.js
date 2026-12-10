// Lazy Firebase Auth + Firestore adapter.
// Dynamically imported only when FIREBASE_SYNC is active so local-only PWA builds stay lean.
// Document path & shape match `firestore.rules`:
//   users/{uid}/appState/main -> { state, clientTs, schemaVersion: 1, updatedAt: serverTimestamp() }
import { FIREBASE_CONFIG, isFirebaseConfigured } from './config.js'

export const SCHEMA_VERSION = 1

let initPromise = null

export async function getFirebase() {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase is not configured. Add VITE_FIREBASE_* values to .env.')
  }
  if (!initPromise) {
    initPromise = (async () => {
      const [{ initializeApp, getApps }, authMod, fsMod] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ])
      const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG)
      const auth = authMod.getAuth(app)
      let db
      try {
        db = fsMod.initializeFirestore(app, {
          localCache: fsMod.persistentLocalCache({
            tabManager: fsMod.persistentMultipleTabManager(),
          }),
        })
      } catch {
        // Already initialized (e.g., HMR) or IndexedDB unavailable in private browsing
        db = fsMod.getFirestore(app)
      }
      return { app, auth, db, authMod, fsMod }
    })()
  }
  return initPromise
}

function mapUser(u) {
  if (!u) return null
  return {
    id: u.uid,
    name: u.displayName || (u.email ? u.email.split('@')[0] : 'Athlete'),
    email: u.email || null,
    photoURL: u.photoURL || null,
    provider: 'firebase',
  }
}

export function sanitizeStateForSync(state) {
  const clean = JSON.parse(JSON.stringify(state))
  // In-progress workouts stay device-local (also enforced by firestore.rules).
  delete clean.active
  return clean
}

export async function waitForInitialAuth() {
  const { auth, authMod } = await getFirebase()
  return new Promise(resolve => {
    const unsub = authMod.onAuthStateChanged(auth, u => {
      unsub()
      resolve(mapUser(u))
    })
  })
}

export async function onFirebaseAuth(cb) {
  const { auth, authMod } = await getFirebase()
  return authMod.onAuthStateChanged(auth, u => cb(mapUser(u)))
}

export async function signInWithGoogle() {
  const { auth, authMod } = await getFirebase()
  const provider = new authMod.GoogleAuthProvider()
  try {
    const cred = await authMod.signInWithPopup(auth, provider)
    return mapUser(cred.user)
  } catch (e) {
    // Standalone iOS/Android PWAs often block popups — fall back cleanly to redirect.
    if (e?.code === 'auth/popup-blocked' || e?.code === 'auth/operation-not-supported-in-this-environment') {
      await authMod.signInWithRedirect(auth, provider)
      return null
    }
    throw e
  }
}

export async function signOutFirebase() {
  const { auth, authMod } = await getFirebase()
  await authMod.signOut(auth)
}

export async function pullFirebaseState(uid) {
  const { db, fsMod } = await getFirebase()
  const ref = fsMod.doc(db, 'users', uid, 'appState', 'main')
  const snap = await fsMod.getDoc(ref)
  if (!snap.exists()) return null
  const data = snap.data()
  return data?.state && typeof data.state === 'object' ? data.state : null
}

export async function pushFirebaseState(uid, state) {
  const { db, fsMod } = await getFirebase()
  const ref = fsMod.doc(db, 'users', uid, 'appState', 'main')
  const clean = sanitizeStateForSync(state)
  await fsMod.setDoc(ref, {
    state: clean,
    clientTs: typeof clean._ts === 'number' && clean._ts >= 0 ? clean._ts : Date.now(),
    schemaVersion: SCHEMA_VERSION,
    updatedAt: fsMod.serverTimestamp(),
  })
}

export async function subscribeFirebaseState(uid, onState) {
  const { db, fsMod } = await getFirebase()
  const ref = fsMod.doc(db, 'users', uid, 'appState', 'main')
  return fsMod.onSnapshot(ref, snap => {
    if (!snap.exists()) return
    // Ignore our own pending local writes to avoid echo loops.
    if (snap.metadata?.hasPendingWrites) return
    const data = snap.data()
    if (data?.state && typeof data.state === 'object') onState(data.state)
  })
}
