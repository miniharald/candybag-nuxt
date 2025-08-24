<template>
  <div class="w-full flex items-center px-4 py-2 h-[4.375rem] bg-candybag-orange-600 border-b-2 border-candybag-neutral-300">
    <img
      :src="`/img/avatars/${user.avatar || 1}.webp`"
      alt="Avatar"
      class="h-12 w-12 rounded-full object-cover border-2 border-candybag-neutral-300 mr-4"
    />
    <span class="font-marker text-2xl flex-1 truncate text-left">
      {{ user.username || 'Guest' }}
    </span>
    <div v-if="user.totalPoints" class="flex items-center mr-4 bg-candybag-orange-700 px-3 py-1 rounded-full">
      <img src="/img/candy/candy1.png" alt="Candy" class="w-6 h-6 mr-2" />
      <span class="font-marker text-xl text-amber-300">{{ user.totalPoints }}</span>
    </div>
    <div class="relative ml-4">
      <button @click="toggleMenu" class="focus:outline-none">
        <svg class="w-8 h-8 text-candybag-neutral-100" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <div v-if="menuOpen" class="absolute right-0 mt-2 w-40 bg-candybag-neutral-900 rounded shadow-lg z-50">
        <button @click="goToGames" class="block w-full text-left px-4 py-2 hover:bg-candybag-orange-400">Spelen</button>
        <button @click="goToStatistics" class="block w-full text-left px-4 py-2 hover:bg-candybag-orange-400">Godispåsen</button>
        <button @click="goToSettings" class="block w-full text-left px-4 py-2 hover:bg-candybag-orange-400">Inställningar</button>
        <button @click="logout" class="block w-full text-left px-4 py-2 hover:bg-candybag-orange-400">Logga ut</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '../../stores/userStore';
import { computed, ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const userStore = useUserStore();
const user = computed(() => userStore.getUser);
const menuOpen = ref(false);
const router = useRouter();
const isAuthenticated = ref(false);

onMounted(async () => {
  try {
    const { $firebaseAuth } = useNuxtApp();
    isAuthenticated.value = !!$firebaseAuth?.currentUser;
    
  } catch (e) {
    console.error('Error checking authentication in main menu:', e);
    isAuthenticated.value = false;
  }
});

function toggleMenu() {
  menuOpen.value = !menuOpen.value;
}

function goToGames() {
  menuOpen.value = false;
  router.push('/games');
}

function goToStatistics() {
  menuOpen.value = false;
  router.push('/statistics');
}

function goToSettings() {
  menuOpen.value = false;
  router.push('/settings');
}

function logout() {
  menuOpen.value = false;
  const { $firebaseAuth } = useNuxtApp();
  if ($firebaseAuth) {
    $firebaseAuth.signOut();
  }
  userStore.setUser({
    id: '',
    username: '',
    email: '',
    avatar: 1,
    points: {
      spelling: { level1: 0, level2: 0, level3: 0 },
      math: { level1: 0, level2: 0, level3: 0 },
    },
    gameSettings: []
  });
  router.push('/auth/login');
}
</script>
