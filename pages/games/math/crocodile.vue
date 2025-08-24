<template>
  <div class="flex flex-col items-center min-h-screen bg-candybag-blue-700 text-candybag-neutral-100 p-8">
    <CandybagPageHeader 
      title="Krokodilspelet" 
      subtitle="Dra siffrorna till rätt sida av krokodilen" 
    />
    <div class="w-full max-w-4xl">
      <ClientOnly>
        <div class="flex flex-col items-center">
          <div class="gameDisplayer flex flex-col items-center justify-evenly mt-2">
      <div class="final flex items-center justify-between w-[25rem] mx-auto">
        <div
          class="emptyBox shadow-lg rounded-lg w-[6.25rem] h-[6.25rem] flex items-center justify-center border border-candybag-orange-400 mx-2 cursor-pointer"
          data-drop-target="greater"
          @drop="(e) => dragDrop.onDrop(e, 'greater')"
          @dragover="dragDrop.onDragOver"
          @dragenter="(e) => dragDrop.onDragEnter(e, 'greater')"
          @dragleave="(e) => dragDrop.onDragLeave(e, 'greater')"
          :class="{ 'bg-candybag-orange-200 border-candybag-orange-500': dragDrop.getDragOverState('greater') }"
        >
          <div v-if="greater.length === 0" class="text-candybag-neutral-300 text-2xl">?</div>
          <div 
            v-else 
            class="shadow-lg rounded-lg w-[6.25rem] h-[6.25rem] flex items-center justify-center bg-candybag-orange-500 border border-candybag-orange-400 text-2xl font-bold cursor-pointer"
            @click="clearGreater"
          >
            <span class="number mx-auto">{{ greater[0] }}</span>
          </div>
        </div>
        <div class="crocodile text-2xl font-marker text-shadow mx-2">
          <img src="/img/crocodile.png" alt="Crocodile" class="w-[100px] h-auto" />
        </div>
        <div
          class="emptyBox shadow-lg rounded-lg w-[6.25rem] h-[6.25rem] flex items-center justify-center border border-candybag-orange-400 mx-2 cursor-pointer"
          data-drop-target="lower"
          @drop="(e) => dragDrop.onDrop(e, 'lower')"
          @dragover="dragDrop.onDragOver"
          @dragenter="(e) => dragDrop.onDragEnter(e, 'lower')"
          @dragleave="(e) => dragDrop.onDragLeave(e, 'lower')"
          :class="{ 'bg-candybag-orange-200 border-candybag-orange-500': dragDrop.getDragOverState('lower') }"
        >
          <div v-if="lower.length === 0" class="text-candybag-neutral-300 text-2xl">?</div>
          <div 
            v-else 
            class="shadow-lg rounded-lg w-[6.25rem] h-[6.25rem] flex items-center justify-center bg-candybag-orange-500 border border-candybag-orange-400 text-2xl font-bold cursor-pointer"
            @click="clearLower"
          >
            <span class="number mx-auto">{{ lower[0] }}</span>
          </div>
        </div>
      </div>
      <div class="list flex mt-5 h-[7.5rem] mx-auto">
        <div class="flex gap-2">
          <div 
            v-for="(number, index) in numbers" 
            :key="index" 
            class="shadow-lg rounded-lg w-[6.25rem] h-[6.25rem] flex items-center justify-center border border-candybag-orange-400 mx-2 bg-candybag-orange-500 cursor-grab active:cursor-grabbing hover:bg-candybag-orange-400 transition-colors select-none text-2xl font-bold"
            draggable="true"
            @dragstart="(e) => dragDrop.onDragStart(e, number, index)"
            @dragend="dragDrop.onDragEnd"
            @mousedown="(e) => dragDrop.onMouseDown(e, number, index)"
            @click="selectNumber(number, index)"
            style="user-select: none; -webkit-user-select: none; -moz-user-select: none; -ms-user-select: none; pointer-events: auto;"
          >
            {{ number }}
          </div>
        </div>
      </div>
    </div>
    <div
      v-if="dragDrop.isDragging && dragDrop.getCurrentDraggedNumber() !== null"
      class="fixed pointer-events-none z-50 shadow-lg rounded-lg w-[6.25rem] h-[6.25rem] flex items-center justify-center bg-candybag-orange-500 border border-candybag-orange-400 text-2xl font-bold opacity-75"
      :style="{
        left: dragDrop.dragPosition.value.x + 'px',
        top: dragDrop.dragPosition.value.y + 'px'
      }"
    >
      {{ dragDrop.getCurrentDraggedNumber() }}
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
            <h3 class="text-xl font-bold">{{ isCorrect ? 'Grattis! Du matade krokodilen rätt!' : 'Tyvärr, försök igen.' }}</h3>
            <div v-if="!isCorrect" class="text-lg">Största talet var <span class="font-bold">{{ Math.max(nr1, nr2) }}</span></div>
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
import { ref, computed, watch } from 'vue';
import { useGameNavigation } from '~/composables/useGameNavigation';
import { useUserStore } from '~/stores/userStore';
import { useGamePoints } from '~/composables/useGamePoints';
import { useDragAndDrop } from '~/composables/useDragAndDrop';
import CandybagCard from '~/components/ui/CandybagCard.vue';
import CandybagButton from '~/components/ui/CandybagButton.vue';
import CandybagDialog from '~/components/ui/CandybagDialog.vue';
import CandybagPageHeader from '~/components/ui/CandybagPageHeader.vue';
import { GameId } from '~/constants/gameIds';

const userStore = useUserStore();
const { goToGamesMenu } = useGameNavigation();
const { awardPoints } = useGamePoints();

const nr1 = ref<number>(0);
const nr2 = ref<number>(0);
const greater = ref<number[]>([]);
const lower = ref<number[]>([]);
const numbers = ref<number[]>([]);
const greaterDisabled = ref<boolean>(false);
const lowerDisabled = ref<boolean>(false);
const showCongratulations = ref<boolean>(false);

const dragDrop = useDragAndDrop({
  onDrop: (number: number, index: number, target: string) => {
    if (target === 'greater' && greater.value.length === 0) {
      greater.value.push(number);
      numbers.value.splice(index, 1);
    } else if (target === 'lower' && lower.value.length === 0) {
      lower.value.push(number);
      numbers.value.splice(index, 1);
    }
  }
});

const isCorrect = computed(() => {
  if (greater.value.length === 0 || lower.value.length === 0) return false;
  const g = greater.value[0];
  const l = lower.value[0];
  if (typeof g !== 'number' || typeof l !== 'number') return false;
  return g > l;
});

function selectNumber(number: number, index: number) {
  if (greater.value.length === 0) {
    greater.value.push(number);
    numbers.value.splice(index, 1);
  } else if (lower.value.length === 0) {
    lower.value.push(number);
    numbers.value.splice(index, 1);
  }
}

function clearGreater() {
  if (greater.value.length > 0) {
    const number = greater.value.pop();
    if (number !== undefined) {
      numbers.value.push(number);
    }
  }
}

function clearLower() {
  if (lower.value.length > 0) {
    const number = lower.value.pop();
    if (number !== undefined) {
      numbers.value.push(number);
    }
  }
}

function generateNumbers() {
  const mathLevel = userStore.getLevelForCategory('math');
  let maxNumber = 20;
  
  // Adjust number range based on math level
  if (mathLevel >= 2) {
    maxNumber = 50;
  }
  
  do {
    nr1.value = Math.floor(Math.random() * maxNumber + 1);
    nr2.value = Math.floor(Math.random() * maxNumber + 1);
  } while (nr1.value === nr2.value);
  
  numbers.value = [nr1.value, nr2.value];
  greater.value = [];
  lower.value = [];
  greaterDisabled.value = false;
  lowerDisabled.value = false;
}

generateNumbers();

function reset() {
  const allNumbers = [...greater.value, ...lower.value];
  greater.value = [];
  lower.value = [];
  numbers.value = [nr1.value, nr2.value];
  greaterDisabled.value = false;
  lowerDisabled.value = false;
}

async function nextAssignment() {
  if (greater.value.length > 0 && lower.value.length > 0) {
    const g = greater.value[0];
    const l = lower.value[0];
    if (typeof g === 'number' && typeof l === 'number' && g > l) {
      await awardPoints(GameId.CROCODILE, 1);
    }
    showCongratulations.value = true;
  } else {
    generateNumbers();
    return;
  }
}

function goBack() {
  goToGamesMenu();
}

watch(showCongratulations, (val) => {
  if (!val) {
    generateNumbers();
  }
});
</script>
