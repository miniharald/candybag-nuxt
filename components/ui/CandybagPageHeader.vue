<template>
  <div class="text-center mb-8">
    <h1 class="text-3xl font-gloria font-bold mb-2">{{ title }}</h1>
    <p v-if="subtitle" class="text-lg" v-html="subtitle"></p>
  </div>
</template>

<script setup lang="ts">
interface Props {
  title: string;
  subtitle?: string;
}

defineProps<Props>();
</script>
