<template>
  <div class="flex flex-col items-center min-h-screen bg-candybag-blue-700 text-candybag-neutral-100 p-8">
    <CandybagPageHeader 
      title="Matteresan" 
      subtitle="Lös räknestyckena med miniräknaren" 
    />
    <CandybagCard class="w-full max-w-3xl">
      <div class="flex flex-col items-center">
        <div class="mb-4 w-full flex justify-center">
        <div class="flex items-center gap-4">
          <span class="number text-2xl font-bold">{{ nr1 }}</span>
          <span class="crocodile text-2xl text-shadow mx-2">
            {{ getOperationSymbol(type) }}
          </span>
          <span class="number text-2xl font-bold">{{ nr2 }}</span>
          <span class="crocodile text-2xl text-shadow mx-2">=</span>
          <span class="answer-input text-2xl text-center">{{ userInputDisplay }}</span>
        </div>
      </div>
      <CandybagCalculator @digit="handleDigit" />
      <div class="flex gap-4 mt-4">
        <CandybagButton :icon="'mdi:arrow-left'" @click="goBack">Huvudmenyn</CandybagButton>
        <CandybagButton :icon="'mdi:refresh'" @click="reset">Ångra</CandybagButton>
        <CandybagButton :icon="'mdi:arrow-right'" @click="checkAnswer">Fortsätt</CandybagButton>
      </div>
      <CandybagDialog v-model="showCongratulations" :width="'24rem'">
        <template #default>
          <div class="flex flex-col items-center gap-4">
            <h3 class="text-xl font-bold">{{ isCorrect ? 'Grattis! Du räknade rätt!' : 'Tyvärr, försök igen.' }}</h3>
            <div v-if="!isCorrect && answer !== null" class="text-lg">Rätt svar var: <span class="font-bold">{{ answer }}</span></div>
            <CandybagButton :icon="'mdi:arrow-right'" @click="showCongratulations = false">Fortsätt</CandybagButton>
          </div>
        </template>
      </CandybagDialog>
      </div>
    </CandybagCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useGameNavigation } from '~/composables/useGameNavigation';
import { useUserStore } from '~/stores/userStore';
import { useGamePoints } from '~/composables/useGamePoints';
import { useMathOperations, type MathOperation } from '~/composables/useMathOperations';
import { useGamesStore } from '~/stores/gamesStore';
import CandybagCard from '~/components/ui/CandybagCard.vue';
import { api } from '~/utils/api';
import type { MathProblemChallenge } from '~/types/api';
import CandybagButton from '~/components/ui/CandybagButton.vue';
import CandybagDialog from '~/components/ui/CandybagDialog.vue';
import CandybagCalculator from '~/components/game/CandybagCalculator.vue';
import CandybagPageHeader from '~/components/ui/CandybagPageHeader.vue';
import { GameId } from '~/constants/gameIds';

const userStore = useUserStore();
const { goToGamesMenu } = useGameNavigation();
const { awardPoints } = useGamePoints();
const { generateMathProblem, getOperationSymbol, mapOperationToMathOperation } = useMathOperations();
const gamesStore = useGamesStore();

const type = ref<MathOperation>('plus');
const nr1 = ref<number>(0);
const nr2 = ref<number>(0);
const answer = ref<number | null>(0);
const userInput = ref<string>('');
const currentProblem = ref<MathProblemChallenge | null>(null);
const showCongratulations = ref<boolean>(false);
const isCorrect = ref<boolean>(false);

const userInputDisplay = computed(() => userInput.value.split('').join(' '));

async function generateNumbers() {
  const mathLevel = userStore.getLevelForCategory('math');
  userInput.value = '';
  
  try {
    const problem = await gamesStore.generateMathProblem(mathLevel, 'journey');
    currentProblem.value = problem;
    nr1.value = problem.nr1;
    nr2.value = problem.nr2;
    type.value = mapOperationToMathOperation(problem.operation);
  } catch (error) {
    console.error('Error generating problem:', error);
    const problem = generateMathProblem({ mathLevel });
    nr1.value = problem.nr1;
    nr2.value = problem.nr2;
    type.value = problem.operation;
    answer.value = problem.answer;
  }
}

function handleDigit(digit: string) {
  if (userInput.value.length < 4) {
    userInput.value += digit;
  }
}

function reset() {
  userInput.value = '';
}

async function checkAnswer() {
  if (userInput.value.length > 0) {
    const userAnswer = Number(userInput.value.replace(',', '.'));
    let isUserCorrect = false;
    
    if (currentProblem.value && currentProblem.value.problemId) {
      try {
        const validation = await gamesStore.validateMathAnswer(
          currentProblem.value.problemId,
          userAnswer,
          'journey',
          userStore.getLevelForCategory('math')
        );
        isUserCorrect = validation.isCorrect;
        answer.value = validation.isCorrect ? null : (validation.correctAnswer || null);
        // Store next challenge if provided
        if (validation.nextChallenge) {
          currentProblem.value = validation.nextChallenge;
        }
      } catch (error) {
        console.error('Error validating answer:', error);
        isUserCorrect = Number(userInput.value.replace(',', '.')) === answer.value;
      }
    } else {
      isUserCorrect = Number(userInput.value.replace(',', '.')) === answer.value;
    }
    
    isCorrect.value = isUserCorrect;
    
    if (isUserCorrect) {
      try {
        await awardPoints(GameId.JOURNEY, 1);
      } catch (error) {
        console.error('Error adding points:', error);
      }
    }
    
    showCongratulations.value = true;
  }
}

function goBack() {
  goToGamesMenu();
}

watch(showCongratulations, async (val) => {
  if (!val) {
    if (currentProblem.value?.problemId) {
      nr1.value = currentProblem.value.nr1;
      nr2.value = currentProblem.value.nr2;
      type.value = mapOperationToMathOperation(currentProblem.value.operation);
    } else {
      await generateNumbers();
    }
    userInput.value = '';
  }
});

onMounted(async () => {
  await generateNumbers();
});
</script>
