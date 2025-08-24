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
    <InputText
      :value="modelValue"
      :id="id"
      :type="type"
      :placeholder="placeholder"
      :required="required"
      :disabled="disabled"
      :maxlength="maxlength"
      :aria-describedby="error ? `${id}-error` : undefined"
      :aria-invalid="error ? 'true' : 'false'"
      :pt="{ 
        root: [
          'w-full p-2 rounded bg-candybag-neutral-900 text-candybag-neutral-100 border transition-colors',
          error 
            ? 'border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-400/20' 
            : 'border-candybag-orange-400 focus:border-candybag-orange-300 focus:ring-2 focus:ring-candybag-orange-400/20',
          disabled ? 'opacity-50 cursor-not-allowed' : ''
        ].join(' ')
      }"
      @input="handleInput"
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
  modelValue: String,
  label: String,
  id: { type: String, required: true },
  type: { type: String, default: 'text' },
  placeholder: String,
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  error: String,
  helperText: String,
  maxlength: Number,
});

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>();

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement;
  emit('update:modelValue', target.value);
}
</script>
