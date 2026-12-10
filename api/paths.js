import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const API_DIR = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(API_DIR, '..');

// Load root .env once on first import without overwriting already-set env vars.
// Skipped when running under node:test so test suites stay isolated from local .env files.
if (!process.env.NODE_TEST_CONTEXT) {
  const envPath = path.join(ROOT_DIR, '.env');
  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) process.env[key] = val;
    }
  }
}

export const DEFAULT_DATA_DIR = path.join(ROOT_DIR, 'data');
export const DEFAULT_CREDENTIAL_DIR = path.join(ROOT_DIR, 'coach-auth');
export const FRONTEND_DIST_DIR = path.join(ROOT_DIR, 'frontend', 'dist');
export const MEDIA_DIR = path.join(ROOT_DIR, 'media');
