<template>
  <div class="flex flex-col items-center min-h-screen bg-candybag-blue-700 text-candybag-neutral-100 p-8">
    <CandybagPageHeader 
      title="Hänga gubbe" 
      subtitle="Gissa ordet innan gubben hängs" 
    />
    <CandybagCard class="w-full max-w-3xl">
      <div class="flex flex-col items-center">
        <div class="mb-4">
        <template v-if="gamesStore.words.length === 0">
          <div class="h-48 flex items-center justify-center">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
          </div>
        </template>
        <template v-else>
          <img :src="`/img/hangman/${wrongGuesses}.png`" alt="Hangman" class="h-48 mx-auto" />
        </template>
      </div>
      <div class="text-2xl font-marker mb-4">
        <span :class="{
          'text-candybag-success-500': hasWon,
          'text-candybag-error-500': hasLost
        }">{{ wordStatus }}</span>
      </div>
      <CandybagKeyboard
        :disabled-letters="guessedLetters"
        :all-disabled="allDisabled || gamesStore.words.length === 0"
        @key="handleGuess"
      />
      <div class="flex gap-4 mt-4">
        <CandybagButton :icon="'mdi:arrow-left'" @click="goBack">Huvudmenyn</CandybagButton>
        <CandybagButton :icon="'mdi:help-circle'" @click="showHelp = true" :disabled="gamesStore.words.length === 0">Hjälp</CandybagButton>
        <CandybagButton :icon="'mdi:arrow-right'" @click="nextWord" :disabled="gamesStore.words.length === 0">Fortsätt</CandybagButton>
      </div>
      <CandybagDialog
        v-model="showHelp"
        :width="'24rem'"
      >
        <template #default>
          <div class="flex flex-col items-center gap-4">
            <h3 class="text-xl font-bold">Tips</h3>
            <div class="text-lg">{{ currentWord.help }}</div>
            <CandybagButton :icon="'mdi:close'" @click="showHelp = false">Stäng</CandybagButton>
          </div>
        </template>
      </CandybagDialog>
      <CandybagDialog
        v-model="showCongratulations"
        :width="'24rem'"
      >
        <template #default>
          <div class="flex flex-col items-center gap-4">
            <h3 class="text-xl font-bold">{{ hasWon ? 'Grattis! Du vann!' : 'Tyvärr, du förlorade.' }}</h3>
            <div v-if="!hasWon" class="text-lg">
              Rätt ord var: <span class="font-bold">{{ currentWord.word }}</span>
            </div>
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
import { useGameNavigation } from '~/composables/useGameNavigation';
import { useGamesStore } from '~/stores/gamesStore';
import { useUserStore } from '~/stores/userStore';
import { useGamePoints } from '~/composables/useGamePoints';
import type { Word } from '@/types/games';
import CandybagCard from '~/components/ui/CandybagCard.vue';
import CandybagButton from '~/components/ui/CandybagButton.vue';
import CandybagKeyboard from '~/components/game/CandybagKeyboard.vue';
import CandybagDialog from '~/components/ui/CandybagDialog.vue';
import CandybagPageHeader from '~/components/ui/CandybagPageHeader.vue';
import { GameId } from '~/constants/gameIds';

const { goToGamesMenu } = useGameNavigation();
const gamesStore = useGamesStore();
const userStore = useUserStore();
const { awardGamePoints } = useGamePoints();

// Initialize with an empty word object
const currentWord = ref<Word>({ 
  word: '', 
  ref: '', 
  level: 0, 
  group: { id: 1, name: 'food' }, 
  help: '',
  hasImage: true
});

const guessedLetters = ref<string[]>([]);
const wrongGuesses = ref<number>(0);
const allDisabled = ref<boolean>(false);
const showHelp = ref<boolean>(false);
const showCongratulations = ref<boolean>(false);
const closeByButton = ref<boolean>(false);

onMounted(async () => {
  // Fetch words for the user's spelling level
  const spellingLevel = userStore.getLevelForCategory('spelling');
  await gamesStore.fetchWordsByLevel(spellingLevel);
  setRandomWord();
});

function setRandomWord() {
  const words = gamesStore.words;
  if (words.length > 0) {
    const randomIndex = Math.floor(Math.random() * words.length);
    const selectedWord = words[randomIndex];
    if (selectedWord) {
      currentWord.value = selectedWord;
    }
  }
}

const wordStatus = computed(() => {
  return currentWord.value.word
    .split('')
    .map((letter: string) => guessedLetters.value.includes(letter) ? letter : '_')
    .join(' ');
});

const hasWon = computed(() => wordStatus.value.replace(/\s/g, '') === currentWord.value.word);
const hasLost = computed(() => wrongGuesses.value >= 11);

async function handleGuess(letter: string) {
  if (allDisabled.value || guessedLetters.value.includes(letter)) return;
  guessedLetters.value.push(letter);
  if (currentWord.value.word.includes(letter)) {
    if (hasWon.value) {
      allDisabled.value = true;
      showCongratulations.value = true;
      
      // Award game-specific points based on the word's level
      await awardGamePoints(GameId.HANGMAN, 1, currentWord.value.level);
    }
  } else {
    wrongGuesses.value++;
    if (hasLost.value) {
      allDisabled.value = true;
      showCongratulations.value = true;
    }
  }
}

function nextWord() {
  showCongratulations.value = false;
  guessedLetters.value = [];
  wrongGuesses.value = 0;
  allDisabled.value = false;
  setRandomWord();
  closeByButton.value = false;
}

function goBack() {
  goToGamesMenu();
}
</script>
