<template>
  <div class="flex flex-col min-h-screen items-center bg-candybag-blue-700 text-candybag-neutral-100 p-8 mx-auto w-full">
  <CandybagPageHeader title="Välj ett spel" />
    <div v-if="gamesStore.gameCategories.length === 0 || gamesStore.games.length === 0" class="flex items-center justify-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
    </div>
    <div v-else class="flex flex-col md:flex-row gap-8 max-w-4xl">
      <CandybagGameMenu 
        v-for="category in activeGameCategories"
        :key="category.name"
        :title="category.displayName" 
        :games="getGamesForCategory(category.name)" 
        @select="(gameId: string) => selectGame(category.name, gameId)" 
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useGamesStore } from '~/stores/gamesStore';
import CandybagGameMenu from '~/components/game/CandybagGameMenu.vue';

import CandybagPageHeader from '~/components/ui/CandybagPageHeader.vue';

const router = useRouter();
const gamesStore = useGamesStore();

const activeGameCategories = computed(() => 
  gamesStore.gameCategories.filter(category => category.isActive)
);

function getGamesForCategory(categoryName: string) {
  const games = gamesStore.games.filter(game => game.category.name === categoryName);
  return games;
}

function selectGame(categoryName: string, gameId: string) {
  const game = gamesStore.games.find(g => g.identifier === gameId && g.category.name === categoryName);
  if (game) {
    router.push(game.route);
  } else {
    router.push(`/games/${categoryName}/${gameId}`);
  }
}

onMounted(async () => {
  try {
    await gamesStore.fetchGameData();
  } catch (error) {
    console.error('Error fetching game data:', error);
  }
});
</script>
