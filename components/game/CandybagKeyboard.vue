<template>
  <div class="keyboard">
    <div class="keyboard-row">
      <CandybagButton
        v-for="(letter, idx) in firstRow"
        :key="'row1-' + idx"
        :aria-label="letter"
        :disabled="disabledLetters?.includes(letter)"
        @click="onKeyClick(letter)"
        class="w-10 h-12 flex items-center justify-center"
      >
        {{ letter }}
      </CandybagButton>
    </div>
    <div class="keyboard-row">
      <CandybagButton
        v-for="(letter, idx) in secondRow"
        :key="'row2-' + idx"
        :aria-label="letter"
        :disabled="disabledLetters?.includes(letter)"
        @click="onKeyClick(letter)"
        class="w-10 h-12 flex items-center justify-center"
      >
        {{ letter }}
      </CandybagButton>
    </div>
    <div class="keyboard-row">
      <CandybagButton
        v-for="(letter, idx) in thirdRow"
        :key="'row3-' + idx"
        :aria-label="letter"
        :disabled="disabledLetters?.includes(letter)"
        @click="onKeyClick(letter)"
        class="w-10 h-12 flex items-center justify-center"
      >
        {{ letter }}
      </CandybagButton>
      <CandybagButton
        aria-label="Ångra"
        :icon="'mdi:backspace'"
        @click="onSpecialClick('delete')"
        class="h-12 flex items-center justify-center"
      >
        Ångra
      </CandybagButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import CandybagButton from '../ui/CandybagButton.vue';

const props = defineProps<{
  disabledLetters?: string[];
}>();

const emit = defineEmits(['key', 'special']);

const firstRow = ref(['Q','W','E','R','T','Y','U','I','O','P','Å']);
const secondRow = ref(['A','S','D','F','G','H','J','K','L','Ö','Ä']);
const thirdRow = ref(['Z','X','C','V','B','N','M']);

function onKeyClick(letter: string) {
  emit('key', letter);
}

function onSpecialClick(action: string) {
  emit('special', action);
}
</script>

<style scoped>
.keyboard {
  width: 100%;
  margin: 0;
  padding: 2rem 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.keyboard-row {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}
</style>
