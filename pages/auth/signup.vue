<template>
  <div class="flex flex-col items-center justify-center min-h-screen bg-candybag-blue-700 text-candybag-neutral-100">
    <CandybagCard class="w-[28rem] p-8">
      <h2 class="text-2xl font-bold mb-6 text-center">Skapa konto</h2>
      <form @submit.prevent="signup">
        <div class="mb-4">
          <CandybagInputText
            v-model="username"
            id="username"
            label="Användarnamn"
            required
            placeholder="Välj ett användarnamn"
            :maxlength="32"
          />
        </div>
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
        <div class="mb-4">
          <CandybagInputText
            v-model="password"
            id="password"
            label="Lösenord"
            type="password"
            required
            placeholder="Välj ett lösenord"
            :maxlength="64"
          />
        </div>
        <div class="mb-4">
          <CandybagInputText
            v-model="repeatPassword"
            id="repeatPassword"
            label="Upprepa lösenord"
            type="password"
            required
            placeholder="Upprepa lösenordet"
            :maxlength="64"
          />
          <div v-if="repeatPassword && password !== repeatPassword" class="text-neutral-100 font-bold text-base mt-2" aria-live="polite">Lösenorden matchar inte</div>
        </div>
        <div class="mb-6">
          <CandybagAvatarSelector v-model="avatar" />
        </div>
        <div v-if="errorMsg" class="text-neutral-100 font-bold text-base text-center mb-2" aria-live="polite">{{ errorMsg }}</div>
        <CandybagButton 
          type="submit" 
          class="mx-auto mb-4 flex items-center justify-center" 
          :icon="'mdi:account-plus'"
          :disabled="isLoading"
        >
          {{ isLoading ? 'Skapar konto...' : 'Skapa konto' }}
        </CandybagButton>
      </form>
      <div class="text-center mt-2">
        <NuxtLink to="/auth/login" class="text-candybag-neutral-100 underline">Redan användare? Logga in</NuxtLink>
      </div>
    </CandybagCard>
  </div>
</template>

<script setup lang="ts">
import CandybagCard from '@/components/ui/CandybagCard.vue';
import CandybagButton from '@/components/ui/CandybagButton.vue';
import CandybagInputText from '@/components/forms/CandybagInputText.vue';
import CandybagAvatarSelector from '@/components/forms/CandybagAvatarSelector.vue';
import { ref, computed, nextTick } from 'vue';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { useNuxtApp } from '#app';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/stores/userStore';
import { api } from '@/utils/api';

const router = useRouter();
const userStore = useUserStore();
const username = ref('');
const email = ref('');
const password = ref('');
const repeatPassword = ref('');
const avatar = ref('');
const isLoading = ref(false);
const errorMsg = ref('');

const emailRegex = /^[\w-.]+@[\w-]+\.[a-zA-Z]{2,}$/;
const isEmailValid = computed(() => emailRegex.test(email.value));

async function signup() {
  if (!isEmailValid.value || password.value !== repeatPassword.value) {
    errorMsg.value = 'Please check your input fields';
    return;
  }
  
  isLoading.value = true;
  errorMsg.value = '';
  
  try {
    const { $firebaseAuth } = useNuxtApp();
    
    const userCredential = await createUserWithEmailAndPassword($firebaseAuth, email.value, password.value);
    
    await updateProfile(userCredential.user, {
      displayName: username.value,
      photoURL: avatar.value ? `/img/avatars/${avatar.value}` : undefined
    });

    await new Promise(resolve => setTimeout(resolve, 100));
    
    await api.post('/api/user/create', {
      email: email.value,
      username: username.value,
      avatar: parseInt(avatar.value) || 1
    });

    await new Promise(resolve => setTimeout(resolve, 200));
    
    await userStore.fetchUserInfo();
    
  } catch (error: any) {
    console.error('Signup error:', error);
    errorMsg.value = error.message || 'An error occurred during signup';
  } finally {
    isLoading.value = false;
  }
}
</script>
