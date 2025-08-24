<template>
  <div class="flex flex-col items-center min-h-screen bg-candybag-blue-700 text-candybag-neutral-100 p-8">
    <CandybagPageHeader 
      title="Bokstavera" 
      subtitle="Stava ordet på bilden" 
    />
    <CandybagCard class="w-full max-w-3xl">
      <div class="flex flex-col items-center">
        <div class="mb-4">
        <template v-if="gamesStore.wordsWithImages.length === 0">
          <div class="h-48 flex items-center justify-center">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
          </div>
        </template>
        <template v-else>
          <img 
            v-if="currentWord.hasImage"
            :src="`/img/words/${currentWord.ref}.webp`" 
            :alt="currentWord.word" 
            class="h-48 mx-auto" 
          />
          <div 
            v-else 
            class="h-48 flex items-center justify-center bg-gray-100 rounded-lg mx-auto"
          >
            <span class="text-4xl font-bold text-gray-600">{{ currentWord.word.charAt(0).toUpperCase() }}</span>
          </div>
        </template>
      </div>
      <div class="text-2xl font-marker mb-4">
        <span :class="{ 'text-candybag-success-500': isCorrect, 'text-candybag-error-500': isWrong }">{{ userInputDisplay }}</span>
      </div>
      <CandybagKeyboard :disabled-letters="disabledLetters" :all-disabled="allDisabled || gamesStore.wordsWithImages.length === 0" @key="handleKey" />
      <div class="flex gap-4 mt-4">
        <CandybagButton :icon="'mdi:arrow-left'" @click="goBack">Huvudmenyn</CandybagButton>
        <CandybagButton :icon="'mdi:help-circle'" @click="showHelp = true" :disabled="gamesStore.wordsWithImages.length === 0">Hjälp</CandybagButton>
        <CandybagButton :icon="'mdi:arrow-right'" @click="nextWord" :disabled="gamesStore.wordsWithImages.length === 0">Fortsätt</CandybagButton>
      </div>
      <CandybagDialog v-model="showHelp" :width="'24rem'">
        <template #default>
          <div class="flex flex-col items-center gap-4">
            <h3 class="text-xl font-bold">Tips</h3>
            <div class="text-lg">{{ currentWord.help }}</div>
            <CandybagButton :icon="'mdi:close'" @click="showHelp = false">Stäng</CandybagButton>
          </div>
        </template>
      </CandybagDialog>
      <CandybagDialog v-model="showCongratulations" :width="'24rem'">
        <template #default>
          <div class="flex flex-col items-center gap-4">
            <h3 class="text-xl font-bold">{{ isCorrect ? 'Grattis! Du stavade rätt!' : 'Tyvärr, försök igen.' }}</h3>
            <div v-if="!isCorrect" class="text-lg">Rätt ord var: <span class="font-bold">{{ currentWord.word }}</span></div>
            <CandybagButton :icon="'mdi:arrow-right'" @click="nextWord">Fortsätt</CandybagButton>
          </div>
        </template>
      </CandybagDialog>
      </div>
    </CandybagCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useGamesStore } from '~/stores/gamesStore';
import { useUserStore } from '~/stores/userStore';
import { useGamePoints } from '~/composables/useGamePoints';
import type { Word } from '@/types/games';
import CandybagCard from '~/components/ui/CandybagCard.vue';
import CandybagButton from '~/components/ui/CandybagButton.vue';
import CandybagKeyboard from '~/components/game/CandybagKeyboard.vue';
import CandybagDialog from '~/components/ui/CandybagDialog.vue';
import CandybagPageHeader from '~/components/ui/CandybagPageHeader.vue';
import { useGameNavigation } from '~/composables/useGameNavigation';
import { GameId } from '~/constants/gameIds';

const { goToGamesMenu } = useGameNavigation();
const gamesStore = useGamesStore();
const userStore = useUserStore();
const { awardGamePoints } = useGamePoints();

const currentWord = ref<Word>({ word: '', ref: '', level: 0, group: { id: 1, name: 'food' }, help: '', hasImage: true });
const userInput = ref<string>('');
const disabledLetters = ref<string[]>([]);
const allDisabled = ref<boolean>(false);
const showHelp = ref<boolean>(false);
const showCongratulations = ref<boolean>(false);
const closeByButton = ref<boolean>(false);

const userInputDisplay = computed(() => {
  return userInput.value.split('').join(' ');
});

const isCorrect = computed(() => userInput.value.toUpperCase() === currentWord.value.word.toUpperCase());
const isWrong = computed(() => userInput.value.length === currentWord.value.word.length && !isCorrect.value);

onMounted(async () => {
  // Fetch words for the user's spelling level
  const spellingLevel = userStore.getLevelForCategory('spelling');
  await gamesStore.fetchWordsByLevel(spellingLevel);
  setRandomWord();
});

function setRandomWord() {
  const words = gamesStore.wordsWithImages;
  if (words.length > 0) {
    const randomIndex = Math.floor(Math.random() * words.length);
    const selectedWord = words[randomIndex];
    if (selectedWord) {
      currentWord.value = selectedWord;
    }
  }
}

async function handleKey(letter: string) {
  if (allDisabled.value || userInput.value.length >= currentWord.value.word.length) return;
  userInput.value += letter;
  if (userInput.value.length === currentWord.value.word.length) {
    allDisabled.value = true;
    showCongratulations.value = true;
    if (isCorrect.value) {
      // Award game-specific points based on the word's level
      await awardGamePoints(GameId.SPELL, 1, currentWord.value.level);
    } else {
      disabledLetters.value.push(...userInput.value.split('').filter(l => !currentWord.value.word.includes(l)));
    }
  }
}

function nextWord() {
  showCongratulations.value = false;
  userInput.value = '';
  disabledLetters.value = [];
  allDisabled.value = false;
  setRandomWord();
  closeByButton.value = false;
}

function goBack() {
  goToGamesMenu();
}
</script>
