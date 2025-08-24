<template>
  <button
    :class="[
      'font-voltaire text-base bg-candybag-blue-700 text-candybag-neutral-100 border-candybag-orange-300 border focus:ring-2 focus:ring-candybag-orange-300 focus:outline-none shadow-md transition-colors duration-150 px-6 py-2 rounded flex items-center gap-2',
      disabled
        ? 'opacity-50 cursor-not-allowed bg-candybag-neutral-400 text-candybag-neutral-300 border-candybag-neutral-300'
        : 'hover:bg-candybag-orange-600 active:bg-candybag-orange-700'
    ]"
    :aria-label="ariaLabel"
    :type="type"
    :disabled="disabled"
    @click="$emit('click', $event)"
  >
    <Icon v-if="icon" :name="icon" class="w-5 h-5" />
    <slot />
  </button>
</template>

<script setup lang="ts">

const props = defineProps<{
  ariaLabel?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  icon?: string;
}>();

const ariaLabel = props.ariaLabel ?? 'Button';
const type = props.type ?? 'button';
const disabled = computed(() => props.disabled ?? false);
const icon = computed(() => props.icon);

defineEmits(['click']);
</script>
