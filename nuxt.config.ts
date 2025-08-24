export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  pages: true,
  components: {
    global: true,
    dirs: [
      '~/components'
    ]
  },
  css: [
    'primeicons/primeicons.css',
    '@/assets/css/tailwind.css'
  ],
  build: { transpile: ['primevue'] },
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
plugins: [
  '~/plugins/primevue.ts',
  '~/plugins/primevue-components.ts',
  { src: '~/plugins/firebase.ts', mode: 'client' },
],
runtimeConfig: {
  public: {
    FIREBASE_API_KEY: process.env.NUXT_PUBLIC_FIREBASE_API_KEY,
    FIREBASE_AUTH_DOMAIN: process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    FIREBASE_PROJECT_ID: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID,
    FIREBASE_STORAGE_BUCKET: process.env.NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    FIREBASE_MESSAGING_SENDER_ID: process.env.NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    FIREBASE_APP_ID: process.env.NUXT_PUBLIC_FIREBASE_APP_ID,
    FIREBASE_MEASUREMENT_ID: process.env.NUXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
  }
},
  modules: ['@pinia/nuxt', '@nuxt/icon'],
})