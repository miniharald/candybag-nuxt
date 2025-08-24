<template>
  <CandybagCard>
    <div class="flex flex-col items-center">
      <h2 class="text-xl mb-4">{{ title }}</h2>
      <div class="flex flex-col gap-4 w-full">
        <div v-for="game in games" :key="game.id" class="flex flex-col items-center">
          <span class="font-bold">{{ game.name }}</span>
          <span class="text-sm mb-2">{{ game.description }}</span>
          <CandybagButton @click="$emit('select', game.identifier)" :icon="game.icon">Starta</CandybagButton>
        </div>
      </div>
    </div>
  </CandybagCard>
</template>

<script setup lang="ts">
import CandybagCard from '../ui/CandybagCard.vue';
import CandybagButton from '../ui/CandybagButton.vue';
import type { Game } from '~/types/games';

defineProps<{ 
  title: string; 
  games: Game[]
}>();
</script>
