import admin from 'firebase-admin';

let firebaseApp: admin.app.App;

export function getFirebaseAdmin() {
  if (!firebaseApp) {
    try {
      if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
        firebaseApp = admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          projectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID,
        });
      } else {
        firebaseApp = admin.initializeApp({
          projectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID,
        });
      }
    } catch (error) {
      firebaseApp = admin.app();
    }
  }
  return firebaseApp;
}

export function getFirebaseAuth() {
  return getFirebaseAdmin().auth();
}
