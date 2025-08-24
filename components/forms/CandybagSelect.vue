<template>
  <div class="w-full">
    <label 
      v-if="label" 
      :for="id" 
      class="block mb-2 font-bold text-candybag-neutral-200"
      :class="{ 'text-red-400': error }"
    >
      {{ label }}
      <span v-if="required" aria-label="required" class="text-red-400 ml-1">*</span>
    </label>
    <Select
      :options="options"
      :optionLabel="optionLabel"
      :optionValue="optionValue"
      :modelValue="modelValue"
      :id="id"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :aria-describedby="error ? `${id}-error` : helperText ? `${id}-help` : undefined"
      :aria-invalid="error ? 'true' : 'false'"
      :pt="{
        root: [
          'w-full p-2 rounded bg-candybag-neutral-900 text-candybag-neutral-100 border flex items-center justify-between transition-colors',
          error 
            ? 'border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-400/20' 
            : 'border-candybag-orange-400 focus:border-candybag-orange-300 focus:ring-2 focus:ring-candybag-orange-400/20',
          disabled ? 'opacity-50 cursor-not-allowed' : ''
        ].join(' '),
        option: 'hover:bg-candybag-orange-400 hover:text-candybag-neutral-900 focus:bg-candybag-orange-400 focus:text-candybag-neutral-900',
        label: 'text-candybag-neutral-100',
        list: 'bg-candybag-neutral-900 text-candybag-neutral-100 cursor-pointer border border-candybag-orange-400 rounded shadow-lg focus:outline-none',
      }"
      @update:modelValue="$emit('update:modelValue', $event)"
    />
    <div 
      v-if="error" 
      :id="`${id}-error`"
      class="mt-1 text-sm text-red-400"
      role="alert"
      aria-live="polite"
    >
      {{ error }}
    </div>
    <div 
      v-else-if="helperText" 
      :id="`${id}-help`"
      class="mt-1 text-sm text-candybag-neutral-300"
    >
      {{ helperText }}
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps({
  modelValue: [String, Number],
  label: String,
  id: { type: String, required: true },
  options: { type: Array, required: true },
  optionLabel: { type: String, default: '' },
  optionValue: { type: String, default: '' },
  placeholder: String,
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  error: String,
  helperText: String,
});

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
}>();
</script>
