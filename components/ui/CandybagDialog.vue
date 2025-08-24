<template>
  <Dialog
    v-model:visible="visible"
    :modal="true"
    :closable="false"
    :showHeader="false"
    :style="{ width: width }"
    :dismissableMask="dismissable"
    :pt="{
      root: 'relative bg-candybag-orange-500 border border-candybag-orange-400 flex flex-col py-10 px-5 mx-auto shadow-[2px_2px_0.3125rem_0.0625rem_black] w-fit'
    }"
  >
    <slot />
  </Dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps({
  modelValue: { type: Boolean, required: true },
  width: { type: String, default: '24rem' },
  dismissable: { type: Boolean, default: true }
});
const emit = defineEmits(['update:modelValue']);

const visible = ref(props.modelValue);

watch(() => props.modelValue, (val) => {
  visible.value = val;
});
watch(visible, (val) => {
  emit('update:modelValue', val);
});
</script>


