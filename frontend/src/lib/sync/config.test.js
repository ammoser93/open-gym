import { describe, it, expect } from 'vitest'
import { isFirebaseConfigured, resolveSyncMode } from './config.js'
import { sanitizeStateForSync } from './firebase.js'

const sampleCfg = {
  apiKey: 'AIzaTestKey',
  authDomain: 'opengym-test.firebaseapp.com',
  projectId: 'opengym-test',
}

describe('sync config resolution', () => {
  it('defaults to local-only mode when Firebase keys are absent', () => {
    expect(isFirebaseConfigured({})).toBe(false)
    expect(resolveSyncMode(undefined, {})).toBe('local')
  })

  it('auto-selects firebase when required Firebase keys are configured', () => {
    expect(isFirebaseConfigured(sampleCfg)).toBe(true)
    expect(resolveSyncMode(undefined, sampleCfg)).toBe('firebase')
  })

  it('respects explicit VITE_SYNC_MODE overrides and falls back safely', () => {
    expect(resolveSyncMode('local', sampleCfg)).toBe('local')
    expect(resolveSyncMode('server', sampleCfg)).toBe('server')
    expect(resolveSyncMode('firebase', {})).toBe('local')
    expect(resolveSyncMode('firebase', sampleCfg)).toBe('firebase')
  })
})

describe('Firebase state sanitization', () => {
  it('strips in-progress active workout while leaving synced state intact', () => {
    const input = {
      unit: 'lb',
      _ts: 1700000000000,
      workouts: [{ id: 'w1' }],
      active: { routineId: 'r1', startedAt: 123 },
    }
    const clean = sanitizeStateForSync(input)
    expect(clean.active).toBeUndefined()
    expect(clean.unit).toBe('lb')
    expect(clean.workouts).toEqual([{ id: 'w1' }])
    // Original object must remain untouched so active workout keeps running locally.
    expect(input.active).toEqual({ routineId: 'r1', startedAt: 123 })
  })
})
