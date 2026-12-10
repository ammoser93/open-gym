# Running openGym as a PWA & Enabling Firebase Sync

Docker has been stripped from this repo. openGym runs as a **local-first PWA** out of the box (data stays on your device in browser storage) and is pre-wired for **Firebase Hosting + Auth + Cloud Firestore** whenever you want cross-device sync.

---

## 1. Run locally right now (local-only PWA)

```bash
npm run install:all
npm run dev
```

- Opens on `http://localhost:5173` (and on your local network via `--host`).
- All data stays on the device; exercise images & GIFs load from the pinned jsDelivr CDN and are cached offline by the service worker (`frontend/public/sw.js`).
- To run the built app from a single local Node server (no Docker, no Nginx):
  ```bash
  npm run start:server
  ```
  Then open `http://localhost:8080`.

> **Installing on your phone:** iOS Safari and Android Chrome require **HTTPS** to install a PWA onto your home screen. The quickest free way to get an HTTPS URL for your phone — even while keeping all data local to the device — is **Firebase Hosting** (Step 2 below), or Tailscale Serve on your local network.

---

## 2. Deploy as an HTTPS PWA on Firebase Hosting (still local-only if you want)

1. Create a free Firebase project at https://console.firebase.google.com.
2. Copy `.firebaserc.example` to `.firebaserc` and put in your project ID:
   ```json
   {
     "projects": {
       "default": "your-firebase-project-id"
     }
   }
   ```
3. Build and deploy:
   ```bash
   npm run build
   npx -y firebase-tools@latest login
   npx -y firebase-tools@latest deploy --only hosting
   ```
4. Open `https://<your-project-id>.web.app` on your phone:
   - **iPhone (Safari):** Share → **Add to Home Screen**
   - **Android (Chrome):** `⋮` menu → **Install app** / **Add to Home screen**

With no `VITE_FIREBASE_*` keys set in `.env`, the deployed PWA stays 100% local to each device.

---

## 3. Turn on cross-device sync with Firebase Auth + Firestore

Everything in the codebase is already wired (`frontend/src/lib/sync/firebase.js`, `firestore.rules`, `firebase.json`). To activate it:

1. **Enable Authentication:**
   - Firebase Console → **Authentication** → **Sign-in method** → enable **Google**.
   - Ensure your hosting domain (`<project-id>.web.app` and `localhost`) is under **Authorized domains**.
2. **Create a Firestore database:**
   - Firebase Console → **Firestore Database** → **Create database** (Standard / Production mode).
3. **Deploy the security rules:**
   ```bash
   npx -y firebase-tools@latest deploy --only firestore:rules
   ```
   The rules in `firestore.rules` enforce strict single-user ownership on `users/{uid}/appState/main` and reject any cross-user access or device-local `active` workout payloads.
4. **Register a Web App & paste config into `.env`:**
   - Firebase Console → **Project Settings** → **Your apps** → **Web (`</>`)**.
   - Copy `.env.example` to `.env` and fill in:
     ```dotenv
     VITE_FIREBASE_API_KEY=...
     VITE_FIREBASE_AUTH_DOMAIN=...
     VITE_FIREBASE_PROJECT_ID=...
     VITE_FIREBASE_STORAGE_BUCKET=...
     VITE_FIREBASE_MESSAGING_SENDER_ID=...
     VITE_FIREBASE_APP_ID=...
     ```
5. **Rebuild & redeploy:**
   ```bash
   npm run build
   npx -y firebase-tools@latest deploy
   ```

Once `VITE_FIREBASE_*` keys are present, openGym automatically switches from `local` mode to `firebase` mode:
- Sign in with Google on your phone and laptop.
- Your routines, workout history, body weight, and preferences sync to `users/{uid}/appState/main` (offline-first with Firestore persistent local cache + live snapshot updates).
- In-progress workouts (`active`) stay device-local so an active session is never clobbered mid-workout.
