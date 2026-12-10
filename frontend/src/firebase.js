import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';

export function getEnvFirebaseConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;
  if (apiKey && authDomain && projectId && appId) {
    return { apiKey, authDomain, projectId, appId };
  }
  return null;
}

export function getFirebaseAuthInstance(config) {
  if (!config || !config.apiKey || !config.authDomain || !config.projectId || !config.appId) {
    return null;
  }
  const existing = getApps();
  const app = existing.length > 0 ? existing[0] : initializeApp(config);
  return getAuth(app);
}
