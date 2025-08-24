<template>
  <div class="calculator">
    <div
      v-for="(row, rowIdx) in calculatorRows"
      :key="'row-' + rowIdx"
      class="calculator-row"
    >
      <CandybagButton
        v-for="(digit, idx) in row"
        :key="'digit-' + rowIdx + '-' + idx"
        :aria-label="digit"
        @click="onDigitClick(digit)"
        :class="[
          'h-16 flex items-center justify-center',
          rowIdx === calculatorRows.length - 1 && digit === '0' ? 'w-[9rem]' : 'w-16'
        ]"
      >
        {{ digit }}
      </CandybagButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import CandybagButton from '../ui/CandybagButton.vue';

const emit = defineEmits(['digit']);

const calculatorRows = ref([
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
  ['0', ','],
]);

function onDigitClick(digit: string) {
  emit('digit', digit);
}
</script>

<style scoped>
.calculator {
  width: 100%;
  padding: 2rem 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.calculator-row {
  display: flex;
  justify-content: center;
  gap: 1rem;
}
</style>
