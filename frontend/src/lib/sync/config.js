// Sync backend selection:
//   - 'local'    : Local-first PWA (data stays in this device's storage; zero backend needed)
//   - 'firebase' : Firebase Auth + Cloud Firestore sync (auto-enabled once VITE_FIREBASE_* is set)
//   - 'server'   : Self-hosted Node API (api/server.js) with passkey auth
const env = import.meta.env || {}

export const FIREBASE_CONFIG = {
  apiKey: env.VITE_FIREBASE_API_KEY || '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: env.VITE_FIREBASE_APP_ID || '',
}

export function isFirebaseConfigured(cfg = FIREBASE_CONFIG) {
  return Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId)
}

export function resolveSyncMode(explicit = env.VITE_SYNC_MODE, cfg = FIREBASE_CONFIG) {
  const normalized = String(explicit || '').trim().toLowerCase()
  if (normalized === 'local' || normalized === 'firebase' || normalized === 'server') {
    if (normalized === 'firebase' && !isFirebaseConfigured(cfg)) return 'local'
    return normalized
  }
  return isFirebaseConfigured(cfg) ? 'firebase' : 'local'
}

export const SYNC_MODE = resolveSyncMode()
export const LOCAL_ONLY = SYNC_MODE === 'local'
export const FIREBASE_SYNC = SYNC_MODE === 'firebase'
export const SERVER_SYNC = SYNC_MODE === 'server'
