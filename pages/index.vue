<template>
  <div class="min-h-screen bg-gradient-to-br from-candybag-blue-700 to-candybag-blue-900 flex items-center justify-center p-8">
    <div class="text-center text-candybag-neutral-100 max-w-2xl">
      <h1 class="text-6xl font-gloria font-bold mb-4 text-candybag-yellow-400 drop-shadow-lg">
        Godispåsen
      </h1>
      <p class="text-2xl font-voltaire mb-8 text-candybag-neutral-200">
        Lär dig genom lek och spel!
      </p>
      <p class="text-lg mb-12 text-candybag-neutral-300 leading-relaxed">
        Välkommen till Godispåsen - där lärande möter lek! Spela roliga spel och förbättra dina kunskaper inom stavning, matematik och mycket mer.
      </p>
      <div class="flex flex-col sm:flex-row gap-6 justify-center items-center">
        <NuxtLink 
          to="/auth/login" 
          class="bg-transparent border-2 border-candybag-neutral-300 hover:bg-candybag-neutral-300 hover:text-candybag-blue-900 text-candybag-neutral-300 font-bold py-4 px-8 rounded-full text-xl transition-all duration-300"
        >
          👤 Logga In
        </NuxtLink>
      </div>
      <div class="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div class="bg-candybag-neutral-100/10 backdrop-blur-sm rounded-lg p-6">
          <div class="text-4xl mb-4">📝</div>
          <h3 class="text-xl font-bold mb-2">Stavning</h3>
          <p class="text-sm text-candybag-neutral-300">Förbättra din stavning med roliga ordspel</p>
        </div>
        
        <div class="bg-candybag-neutral-100/10 backdrop-blur-sm rounded-lg p-6">
          <div class="text-4xl mb-4">🔢</div>
          <h3 class="text-xl font-bold mb-2">Matematik</h3>
          <p class="text-sm text-candybag-neutral-300">Lär dig räkna med interaktiva spel</p>
        </div>
        
        <div class="bg-candybag-neutral-100/10 backdrop-blur-sm rounded-lg p-6">
          <div class="text-4xl mb-4">📚</div>
          <h3 class="text-xl font-bold mb-2">Läsning</h3>
          <p class="text-sm text-candybag-neutral-300">Utveckla din läsförståelse</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@/stores/userStore';
import { useRouter } from 'vue-router';
import { watch } from 'vue';

const userStore = useUserStore();
const router = useRouter();

watch(() => userStore.getUser.id, (id) => {
  if (id && id !== '') {
    router.push('/games');
  }
}, { immediate: true });
// Meta tags for SEO
useSeoMeta({
  title: 'Candybag - Lär dig genom lek!',
  ogTitle: 'Candybag - Lär dig genom lek!',
  description: 'Roliga och pedagogiska spel för barn. Förbättra stavning, matematik och läsning genom interaktiva spel.',
  ogDescription: 'Roliga och pedagogiska spel för barn. Förbättra stavning, matematik och läsning genom interaktiva spel.',
  ogImage: '/img/candybag-logo.png',
  twitterCard: 'summary_large_image'
});

// Page title
definePageMeta({
  layout: 'default',
  title: 'Hem'
});
</script>

<style scoped>
/* Custom animations */
.text-shadow {
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}
</style>