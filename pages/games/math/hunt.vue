<template>
  <div class="flex flex-col items-center min-h-screen bg-candybag-blue-700 text-candybag-neutral-100 p-8">
    <CandybagPageHeader 
      title="Sifferjakt" 
      subtitle="Dra rätt siffra för att lösa räknestyckena" 
    />
    
    <div class="w-full max-w-4xl">
      <ClientOnly>
        <div class="flex flex-col items-center">
          <div class="gameDisplayer flex flex-col items-center justify-evenly mt-2">
      <div class="final flex items-center justify-between w-[25rem] mx-auto">
        <div class="shadow-lg rounded-lg w-[6.25rem] h-[6.25rem] flex items-center justify-center bg-candybag-orange-500 border border-candybag-orange-400 font-bold">
          <span class="number mx-auto" :class="{
            'text-2xl': nr1 === null || String(nr1).length <= 2,
            'text-xl': String(nr1).length === 3,
            'text-lg': String(nr1).length > 3
          }">{{ nr1 !== null ? nr1 : '?' }}</span>
        </div>
        <div class="crocodile text-2xl font-marker text-shadow mx-2">
          {{ type !== null ? getOperationSymbol(type) : '+' }}
        </div>
        <div class="shadow-lg rounded-lg w-[6.25rem] h-[6.25rem] flex items-center justify-center bg-candybag-orange-500 border border-candybag-orange-400 font-bold">
          <span class="number mx-auto" :class="{
            'text-2xl': nr2 === null || String(nr2).length <= 2,
            'text-xl': String(nr2).length === 3,
            'text-lg': String(nr2).length > 3
          }">{{ nr2 !== null ? nr2 : '?' }}</span>
        </div>
        <div class="crocodile text-2xl font-marker text-shadow mx-2">=</div>
        <div
          class="emptyBox shadow-lg rounded-lg w-[6.25rem] h-[6.25rem] flex items-center justify-center border border-candybag-orange-400 mx-2 cursor-pointer"
          data-drop-target="result"
          @drop="(e) => dragDrop.onDrop(e, 'result')"
          @dragover="dragDrop.onDragOver"
          @dragenter="(e) => dragDrop.onDragEnter(e, 'result')"
          @dragleave="(e) => dragDrop.onDragLeave(e, 'result')"
          :class="{ 'bg-candybag-orange-200 border-candybag-orange-500': dragDrop.getDragOverState('result') }"
        >
          <div v-if="result.length === 0" class="text-candybag-neutral-300 text-2xl">?</div>
          <div 
            v-else 
            class="shadow-lg rounded-lg w-[6.25rem] h-[6.25rem] flex items-center justify-center bg-candybag-orange-500 border border-candybag-orange-400 font-bold cursor-pointer"
            @click="clearResult"
          >
            <span class="number mx-auto" :class="{
              'text-2xl': String(result[0]).length <= 2,
              'text-xl': String(result[0]).length === 3,
              'text-lg': String(result[0]).length > 3
            }">{{ result[0] }}</span>
          </div>
        </div>
      </div>
      <div class="list flex mt-5 h-[7.5rem] mx-auto">
        <div class="flex gap-2">
          <div 
            v-for="(number, index) in numbers" 
            :key="index" 
            class="shadow-lg rounded-lg w-[6.25rem] h-[6.25rem] flex items-center justify-center border border-candybag-orange-400 mx-2 bg-candybag-orange-500 cursor-grab active:cursor-grabbing hover:bg-candybag-orange-400 transition-colors select-none font-bold"
            draggable="true"
            @dragstart="(e) => dragDrop.onDragStart(e, number, index)"
            @dragend="dragDrop.onDragEnd"
            @mousedown="(e) => dragDrop.onMouseDown(e, number, index)"
            @click="selectNumber(number, index)"
            style="user-select: none; -webkit-user-select: none; -moz-user-select: none; -ms-user-select: none; pointer-events: auto;"
          >
            <span :class="{
              'text-2xl': String(number).length <= 2,
              'text-xl': String(number).length === 3,
              'text-lg': String(number).length > 3
            }">{{ number }}</span>
          </div>
        </div>
      </div>
    </div>
    <div
      v-if="dragDrop.isDragging && dragDrop.getCurrentDraggedNumber() !== null"
      class="fixed pointer-events-none z-50 shadow-lg rounded-lg w-[6.25rem] h-[6.25rem] flex items-center justify-center bg-candybag-orange-500 border border-candybag-orange-400 font-bold opacity-75"
      :style="{
        left: dragDrop.dragPosition.value.x + 'px',
        top: dragDrop.dragPosition.value.y + 'px'
      }"
    >
      <span :class="{
        'text-2xl': String(dragDrop.getCurrentDraggedNumber()).length <= 2,
        'text-xl': String(dragDrop.getCurrentDraggedNumber()).length === 3,
        'text-lg': String(dragDrop.getCurrentDraggedNumber()).length > 3
      }">{{ dragDrop.getCurrentDraggedNumber() }}</span>
    </div>
    
    <CandybagCard class="mt-8 w-[37.5rem] mx-auto">
      <div class="form controlPanel flex flex-row justify-evenly gap-4">
        <CandybagButton :icon="'mdi:arrow-left'" @click="goBack">Huvudmenyn</CandybagButton>
        <CandybagButton :icon="'mdi:refresh'" @click="reset">Ångra</CandybagButton>
        <CandybagButton :icon="'mdi:arrow-right'" @click="nextAssignment">Fortsätt</CandybagButton>
      </div>
      <CandybagDialog v-model="showCongratulations" :width="'24rem'">
        <template #default>
          <div class="flex flex-col items-center gap-4">
            <h3 class="text-xl font-bold">{{ isCorrect ? 'Grattis! Du räknade rätt!' : 'Tyvärr, försök igen.' }}</h3>
            <div v-if="!isCorrect" class="text-lg" :class="{
              'text-base': (nr1 && String(nr1).length > 2) || (nr2 && String(nr2).length > 2) || (answer && String(answer).length > 2),
              'text-sm': (nr1 && String(nr1).length > 3) || (nr2 && String(nr2).length > 3) || (answer && String(answer).length > 3)
            }">
              {{ nr1 }} {{ type ? getOperationSymbol(type) : '+' }} {{ nr2 }} = <span class="font-bold">{{ answer }}</span>
            </div>
            <CandybagButton :icon="'mdi:arrow-right'" @click="showCongratulations = false">Fortsätt</CandybagButton>
          </div>
        </template>
      </CandybagDialog>
    </CandybagCard>
        </div>
      </ClientOnly>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useGameNavigation } from '~/composables/useGameNavigation';
import { useUserStore } from '~/stores/userStore';
import { useGamePoints } from '~/composables/useGamePoints';
import { useMathOperations, type MathOperation } from '~/composables/useMathOperations';
import { useDragAndDrop } from '~/composables/useDragAndDrop';
import CandybagCard from '~/components/ui/CandybagCard.vue';
import CandybagButton from '~/components/ui/CandybagButton.vue';
import CandybagDialog from '~/components/ui/CandybagDialog.vue';
import CandybagPageHeader from '~/components/ui/CandybagPageHeader.vue';
import { GameId } from '~/constants/gameIds';
import { useGamesStore } from '~/stores/gamesStore';
import type { MathProblemChallenge } from '~/types/api';
import { api } from '~/utils/api';

const userStore = useUserStore();
const { goToGamesMenu } = useGameNavigation();
const { awardPoints } = useGamePoints();
const { getOperationSymbol, createNumberSet, generateMathProblem, mapOperationToMathOperation } = useMathOperations();
const gamesStore = useGamesStore();

const type = ref<MathOperation | null>(null);
const nr1 = ref<number | null>(null);
const nr2 = ref<number | null>(null);
const answer = ref<number | null>(null);
const result = ref<number[]>([]);
const numbers = ref<number[]>([]);
const oldNumbers = ref<number[]>([]);
const resultDisabled = ref<boolean>(false);
const showCongratulations = ref<boolean>(false);
const currentProblem = ref<MathProblemChallenge | null>(null);
const isCorrect = ref<boolean>(false);

const dragDrop = useDragAndDrop({
  onDrop: (number: number, index: number, target: string) => {
    if (target === 'result' && result.value.length === 0) {
      result.value.push(number);
      numbers.value.splice(index, 1);
    }
  }
});

function selectNumber(number: number, index: number) {
  if (result.value.length === 0) {
    result.value.push(number);
    numbers.value.splice(index, 1);
  }
}

function clearResult() {
  if (result.value.length > 0) {
    const number = result.value.pop();
    if (number !== undefined) {
      numbers.value.push(number);
    }
  }
}

async function generateNumbers() {
  numbers.value = [];
  oldNumbers.value = [];
  const mathLevel = userStore.getLevelForCategory('math');
  
  try {
    const problem = await gamesStore.generateMathProblem(mathLevel, 'hunt');
    currentProblem.value = problem;
    nr1.value = problem.nr1;
    nr2.value = problem.nr2;
    type.value = mapOperationToMathOperation(problem.operation);
    const baseValue = Math.max(nr1.value, nr2.value);
    const possibleAnswers = Array.from({ length: 5 }, (_, i) => {
      return baseValue + Math.floor(Math.random() * 10) - 5;
    }).filter(n => n > 0);
    numbers.value = possibleAnswers;
    oldNumbers.value = [...numbers.value];
  } catch (error) {
    console.error('Error generating problem:', error);
    const problem = generateMathProblem({ mathLevel });
    nr1.value = problem.nr1;
    nr2.value = problem.nr2;
    type.value = problem.operation;
    answer.value = problem.answer;
    
    if (answer.value !== null) {
      const possibleAnswers = createNumberSet(answer.value, 5);
      numbers.value = possibleAnswers;
      oldNumbers.value = [...numbers.value];
    } else {
      console.error('Answer is null, cannot create number set');
    }
  }
  
  result.value = [];
  resultDisabled.value = false;
}

function reset() {
  resultDisabled.value = false;
  result.value = [];
  numbers.value = [...oldNumbers.value];
}

async function nextAssignment() {
  if (result.value.length > 0) {
    const userResult = typeof result.value[0] === 'number' ? result.value[0] : 0;
    
    if (currentProblem.value && currentProblem.value.problemId) {
      try {
        const validation = await gamesStore.validateMathAnswer(
          currentProblem.value.problemId,
          userResult,
          'hunt',
          userStore.getLevelForCategory('math')
        );
        isCorrect.value = validation.isCorrect;
        answer.value = validation.isCorrect ? null : (validation.correctAnswer || null);
        // Store next challenge if provided
        if (validation.nextChallenge) {
          currentProblem.value = validation.nextChallenge;
        }
      } catch (error) {
        console.error('Error validating answer:', error);
        isCorrect.value = answer.value !== null && userResult === answer.value;
      }
    } else {
      isCorrect.value = answer.value !== null && userResult === answer.value;
    }
    
    if (isCorrect.value) {
      try {
        await awardPoints(GameId.HUNT, 1);
      } catch (error) {
        console.error('Error adding points:', error);
      }
    }
    
    showCongratulations.value = true;
  } else {
    generateNumbers();
    result.value = [];
    numbers.value = [...oldNumbers.value];
    resultDisabled.value = false;
    return;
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
      
      // Create number options based on the current problem
      const baseValue = Math.max(nr1.value, nr2.value);
      const possibleAnswers = Array.from({ length: 5 }, (_, i) => {
        return baseValue + Math.floor(Math.random() * 10) - 5;
      }).filter(n => n > 0); // Ensure positive numbers
      
      numbers.value = possibleAnswers;
      oldNumbers.value = [...numbers.value];
    } else {
      await generateNumbers();
    }
    
    result.value = [];
    resultDisabled.value = false;
  }
});

onMounted(async () => {
  await generateNumbers();
});
</script>
