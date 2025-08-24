import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();
  const firebaseConfig = {
    apiKey: String(config.public.FIREBASE_API_KEY),
    authDomain: String(config.public.FIREBASE_AUTH_DOMAIN),
    projectId: String(config.public.FIREBASE_PROJECT_ID),
    storageBucket: String(config.public.FIREBASE_STORAGE_BUCKET),
    messagingSenderId: String(config.public.FIREBASE_MESSAGING_SENDER_ID),
    appId: String(config.public.FIREBASE_APP_ID),
    measurementId: String(config.public.FIREBASE_MEASUREMENT_ID)
  };

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);

  return {
    provide: {
      firebaseAuth: auth,
    }
  };
});