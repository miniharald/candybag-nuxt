<template>
  <div class="flex flex-col items-center justify-center min-h-screen bg-candybag-blue-700 text-candybag-neutral-100">
    <CandybagCard class="w-[24rem] p-8">
      <h2 class="text-2xl font-bold mb-6 text-center">Logga in</h2>
      <form @submit.prevent="login">
        <div class="mb-4">
          <CandybagInputText
            v-model="email"
            id="email"
            label="E-post"
            type="email"
            required
            placeholder="Din e-postadress"
          />
          <div v-if="email && !isEmailValid" class="text-neutral-100 font-bold text-base mt-2" aria-live="polite">Ogiltig e-postadress</div>
        </div>
        <CandybagInputText
          v-model="password"
          id="password"
          label="Lösenord"
          type="password"
          required
          placeholder="Ditt lösenord"
          :maxlength="64"
        />
        <div v-if="errorMsg" class="text-neutral-100 font-bold text-base text-center mb-2" aria-live="polite">{{ errorMsg }}</div>
        <CandybagButton type="submit" class="mx-auto mt-6 mb-4 flex items-center justify-center" :icon="'mdi:login'">Logga in</CandybagButton>
      </form>
      <div class="text-center mt-2">
        <NuxtLink to="/auth/reset-password" class="text-candybag-neutral-100 underline">Glömt lösenordet?</NuxtLink>
      </div>
      <div class="text-center mt-2">
        <NuxtLink to="/auth/signup" class="text-candybag-neutral-100 underline">Inte användare? Skapa konto</NuxtLink>
      </div>
    </CandybagCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import CandybagCard from '@/components/ui/CandybagCard.vue';
import CandybagButton from '@/components/ui/CandybagButton.vue';
import CandybagInputText from '@/components/forms/CandybagInputText.vue';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { useNuxtApp } from '#app';
import { useUserStore } from '@/stores/userStore';
import { useRouter } from 'vue-router';

const userStore = useUserStore();
const router = useRouter();

const email = ref('');
const password = ref('');
const errorMsg = ref('');

const emailRegex = /^[\w-.]+@[\w-]+\.[a-zA-Z]{2,}$/;
const isEmailValid = computed(() => emailRegex.test(email.value));

async function login() {
  errorMsg.value = '';
  if (!isEmailValid.value) {
    errorMsg.value = 'Ogiltig e-postadress';
    return;
  }
  try {
    const { $firebaseAuth } = useNuxtApp();
  await signInWithEmailAndPassword($firebaseAuth, email.value, password.value);
  await userStore.fetchUserInfo();
  router.push('/games');
  } catch (e: any) {
    console.error('Login error:', e);
    if (e.message && e.message.includes('User not found in database')) {
      errorMsg.value = 'Användaren finns inte i databasen. Vänligen registrera dig först.';
    } else {
      errorMsg.value = 'Fel e-postadress eller lösenord';
    }
  }
}

</script>
