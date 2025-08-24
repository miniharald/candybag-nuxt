<template>
  <div class="flex flex-col items-center justify-center min-h-screen bg-candybag-blue-700 text-candybag-neutral-100">
    <CandybagCard class="w-[24rem] p-8">
      <h2 class="text-2xl font-bold mb-6 text-center">Återställ lösenord</h2>
      <form @submit.prevent="resetPassword">
        <CandybagInputText
          v-model="email"
          id="email"
          label="E-post"
          type="email"
          required
          placeholder="Din e-postadress"
        />
        <div v-if="email && !isEmailValid" class="text-neutral-100 font-bold text-base mt-2" aria-live="polite">Ogiltig e-postadress</div>
        <div v-if="errorMsg" class="text-neutral-100 font-bold text-base text-center mb-2" aria-live="polite">{{ errorMsg }}</div>
        <div v-if="infoMsg" class="text-candybag-green-200 font-bold text-base text-center mb-2" aria-live="polite">{{ infoMsg }}</div>
        <CandybagButton type="submit" class="mx-auto mt-6 mb-4 flex items-center justify-center" :icon="'mdi:email-send'">Skicka återställningsmail</CandybagButton>
      </form>
      <div class="text-center mt-2">
        <NuxtLink to="/auth/login" class="text-candybag-neutral-100 underline">Tillbaka till inloggning</NuxtLink>
      </div>
    </CandybagCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import CandybagCard from '@/components/ui/CandybagCard.vue';
import CandybagButton from '@/components/ui/CandybagButton.vue';
import CandybagInputText from '@/components/forms/CandybagInputText.vue';
import { sendPasswordResetEmail } from 'firebase/auth';
import { useNuxtApp } from '#app';

const email = ref('');
const errorMsg = ref('');
const infoMsg = ref('');

const emailRegex = /^[\w-.]+@[\w-]+\.[a-zA-Z]{2,}$/;
const isEmailValid = computed(() => emailRegex.test(email.value));

async function resetPassword() {
  errorMsg.value = '';
  infoMsg.value = '';
  if (!isEmailValid.value) {
    errorMsg.value = 'Ange en giltig e-postadress för återställning.';
    return;
  }
  try {
    const { $firebaseAuth } = useNuxtApp();
    await sendPasswordResetEmail($firebaseAuth, email.value);
    infoMsg.value = 'Ett e-postmeddelande för återställning har skickats.';
  } catch (e) {
    errorMsg.value = 'Kunde inte skicka återställningsmail. Kontrollera e-postadressen.';
  }
}
</script>
