<template>
  <div class="flex flex-col items-center min-h-screen bg-candybag-blue-700 text-candybag-neutral-100 p-8">
    <CandybagPageHeader 
      title="Kategorisera" 
      :subtitle="`Klicka på alla ord som tillhör kategorin: <span class='font-bold text-amber-400'>${currentWordGroup?.name || ''}</span>`" 
    />
    <div v-if="isLoading" class="flex items-center justify-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
    </div>
    <CandybagCard v-else-if="gameWords.length > 0" class="w-full max-w-4xl">
      <div class="flex flex-wrap justify-center gap-4 mb-8">
        <div 
          v-for="word in gameWords" 
          :key="word.word"
          @click="toggleWord(word)"
          :class="[
            'w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.75rem)] p-6 text-center cursor-pointer rounded-lg border-2 transition-all duration-200 min-h-[100px] flex flex-col justify-center',
            'bg-candybag-neutral-700 border-candybag-neutral-500 hover:bg-candybag-neutral-600 hover:border-candybag-neutral-400',
            selectedWords.includes(word.word) ? 'ring-2 ring-amber-400 bg-amber-600 border-amber-400 text-white' : ''
          ]"
        >
          <div class="font-semibold text-lg">{{ word.word }}</div>
        </div>
      </div>
      <div class="flex gap-4 justify-center">
        <CandybagButton 
          @click="goBack" 
          icon="mdi:arrow-left"
        >
          Huvudmenyn
        </CandybagButton>
        <CandybagButton 
          @click="showHelp = true" 
          icon="mdi:help-circle"
        >
          Hjälp
        </CandybagButton>
        <CandybagButton 
          @click="checkAnswers" 
          icon="mdi:arrow-right"
          :disabled="selectedWords.length === 0"
        >
          Fortsätt
        </CandybagButton>
      </div>
    </CandybagCard>
    <CandybagCard v-else class="text-center">
      <p class="mb-4">Inga kategorier med tillräckligt många ord hittades.</p>
      <CandybagButton @click="goBack" icon="mdi:arrow-left">
        Tillbaka till spel
      </CandybagButton>
    </CandybagCard>
    <CandybagDialog 
      v-model="showResultsDialog" 
      :width="'36rem'"
    >
      <div class="text-center">
        <h3 class="text-xl font-bold mb-4 text-candybag-neutral-100">
          {{ isCorrect ? 'Bra jobbat!' : 'Inte helt rätt' }}
        </h3>
        
        <div v-if="isCorrect" class="mb-6 text-candybag-neutral-100">
          <p class="mb-2">Du hittade alla rätta ord i kategorin "{{ currentWordGroup?.name }}"!</p>
        </div>
        
        <div v-else class="mb-6 text-candybag-neutral-100">
          <p class="mb-4">Inte alla ord var rätt. Här är rätt svar:</p>
          
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div class="bg-candybag-neutral-800 p-3 rounded">
              <h4 class="font-bold text-amber-400 mb-2">Dina val:</h4>
              <div class="space-y-1">
                <div v-for="word in selectedWords" :key="word" 
                     :class="correctWords.includes(word) ? 'text-green-400' : 'text-red-200'">
                  {{ word }} {{ correctWords.includes(word) ? '✓' : '✗' }}
                </div>
              </div>
            </div>
            
            <div class="bg-candybag-neutral-800 p-3 rounded">
              <h4 class="font-bold text-amber-400 mb-2">Rätta ord:</h4>
              <div class="space-y-1">
                <div v-for="word in correctWords" :key="word" class="text-green-400">
                  {{ word }} ✓
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="flex gap-4 justify-center">
          <CandybagButton @click="newGame" icon="mdi:arrow-right">
            Fortsätt
          </CandybagButton>
        </div>
      </div>
    </CandybagDialog>
    <CandybagDialog v-model="showHelp" :width="'24rem'">
      <div class="text-center">
        <h3 class="text-xl font-bold mb-4 text-candybag-neutral-100">Hur man spelar</h3>
        <div class="mb-6 text-candybag-neutral-100">
          <p class="mb-2">Klicka på alla ord som tillhör kategorin:</p>
          <p class="font-bold text-amber-400 text-lg">{{ currentWordGroup?.name }}</p>
          <p class="mt-2">Du ska välja exakt <span class="font-bold text-amber-400">{{ correctWordCount }}</span> ord.</p>
        </div>
        <div class="flex justify-center">
          <CandybagButton @click="showHelp = false" icon="mdi:close">
            Stäng
          </CandybagButton>
        </div>
      </div>
    </CandybagDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useGamesStore } from '../../../stores/gamesStore';
import { useUserStore } from '../../../stores/userStore';
import { useGamePoints } from '../../../composables/useGamePoints';
import type { Word, WordGroup } from '../../../types/games';
import CandybagCard from '../../../components/ui/CandybagCard.vue';
import CandybagButton from '../../../components/ui/CandybagButton.vue';
import CandybagDialog from '../../../components/ui/CandybagDialog.vue';
import CandybagPageHeader from '../../../components/ui/CandybagPageHeader.vue';
import { GameId } from '../../../constants/gameIds';

const router = useRouter();
const gamesStore = useGamesStore();
const userStore = useUserStore();
const { awardPoints: awardGamePointsWithUserLevel } = useGamePoints();

const isLoading = ref(true);
const currentWordGroup = ref<WordGroup | null>(null);
const gameWords = ref<Word[]>([]);
const selectedWords = ref<string[]>([]);
const showResultsDialog = ref(false);
const showHelp = ref(false);
const isCorrect = ref(false);
const correctWords = ref<string[]>([]);

const correctWordCount = computed(() => {
  if (!currentWordGroup.value) return 0;
  return gameWords.value.filter(word => word.group.id === currentWordGroup.value?.id).length;
});

function toggleWord(word: Word) {
  const index = selectedWords.value.indexOf(word.word);
  if (index > -1) {
    selectedWords.value.splice(index, 1);
  } else {
    selectedWords.value.push(word.word);
  }
}

function checkAnswers() {
  if (!currentWordGroup.value) return;
  
  correctWords.value = gamesStore.words
    .filter(word => word.group.id === currentWordGroup.value?.id)
    .map(word => word.word);
  
  const selectedSet = new Set(selectedWords.value);
  const correctSet = new Set(correctWords.value);
  
  const allSelectedAreCorrect = selectedWords.value.every(word => correctSet.has(word));
  const allCorrectAreSelected = correctWords.value.every(word => selectedSet.has(word));
  
  isCorrect.value = allSelectedAreCorrect && allCorrectAreSelected && selectedWords.value.length === correctWords.value.length;
  
  if (isCorrect.value) {
    awardPoints();
  }
  
  showResultsDialog.value = true;
}

async function awardPoints() {
  try {
    await awardGamePointsWithUserLevel(GameId.CATEGORIZE, 1);
    
  } catch (error) {
    console.error('Error awarding points:', error);
  }
}

function newGame() {
  selectedWords.value = [];
  showResultsDialog.value = false;
  isCorrect.value = false;
  correctWords.value = [];
  
  setupGame();
}

function setupGame() {
  const availableGroups = gamesStore.wordGroupsWithEnoughWords;
  
  if (availableGroups.length === 0) {
    console.error('No word groups with enough words found');
    return;
  }
  
  const randomGroup = availableGroups[Math.floor(Math.random() * availableGroups.length)];
  if (!randomGroup) return;
  
  currentWordGroup.value = randomGroup;
  
  const allGroupWords = gamesStore.words.filter(word => word.group.id === randomGroup.id);
  const shuffledGroupWords = allGroupWords.sort(() => Math.random() - 0.5);
  const selectedGroupWords = shuffledGroupWords.slice(0, Math.min(5, allGroupWords.length));
  
  const otherWords = gamesStore.words.filter(word => word.group.id !== randomGroup.id);
  const shuffledOtherWords = otherWords.sort(() => Math.random() - 0.5);
  
  const targetOtherCount = 12 - selectedGroupWords.length;
  const selectedOtherWords = shuffledOtherWords.slice(0, Math.max(0, targetOtherCount));
  
  const allWords = [...selectedGroupWords, ...selectedOtherWords];
  gameWords.value = allWords.sort(() => Math.random() - 0.5).slice(0, 12);
}

function goBack() {
  router.push('/games');
}

onMounted(async () => {
  try {
    const readingLevel = userStore.getLevelForCategory('reading');
    await Promise.all([
      gamesStore.fetchWordsByLevel(readingLevel),
      gamesStore.fetchWordGroups()
    ]);
    
    setupGame();
  } catch (error) {
    console.error('Error loading game:', error);
  } finally {
    isLoading.value = false;
  }
});
</script>
