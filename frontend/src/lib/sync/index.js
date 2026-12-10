export {
  FIREBASE_CONFIG,
  SYNC_MODE,
  LOCAL_ONLY,
  FIREBASE_SYNC,
  SERVER_SYNC,
  isFirebaseConfigured,
  resolveSyncMode,
} from './config.js'

export {
  SCHEMA_VERSION,
  sanitizeStateForSync,
  waitForInitialAuth,
  onFirebaseAuth,
  signInWithGoogle,
  signOutFirebase,
  pullFirebaseState,
  pushFirebaseState,
  subscribeFirebaseState,
} from './firebase.js'
