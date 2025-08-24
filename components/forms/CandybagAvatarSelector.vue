<template>
  <div class="flex flex-col items-center">
    <h3 class="text-lg font-bold mb-2">Välj avatar</h3>
    <div class="flex flex-wrap gap-4 justify-center">
      <button
        v-for="img in avatars"
        :key="img"
        type="button"
        :aria-label="'Välj avatar ' + img"
        @click="selectAvatar(img)"
        :class="[
          'rounded-full overflow-hidden border-4 transition-all flex items-center justify-center',
          'w-20 h-20 aspect-square p-0',
          modelValue === img ? 'border-candybag-orange-400 scale-110' : 'border-transparent',
          'focus:outline-none focus:ring-2 focus:ring-candybag-orange-400'
        ]"
      >
        <img :src="'/img/avatars/' + img" :alt="'Avatar ' + img" class="w-full h-full object-cover rounded-full block" />
      </button>
    </div>
    <div v-if="modelValue" class="mt-4 text-center">
      <span class="text-base">Vald avatar:</span>
      <img :src="'/img/avatars/' + modelValue" alt="Vald avatar" class="inline-block w-10 h-10 ml-2 align-middle" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

const props = defineProps({
  modelValue: String
});
const emit = defineEmits(['update:modelValue']);

const avatars = ref<string[]>([]);

function selectAvatar(img: string) {
  emit('update:modelValue', img);
}

onMounted(async () => {
  avatars.value = [
    '1.webp',
    '2.webp',
    '3.webp',
    '4.webp',
    '5.webp'
  ];
});
</script>