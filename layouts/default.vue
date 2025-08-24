<template>
  <div class="bg-candybag-blue-700 text-candybag-neutral-100 font-font-voltaire min-h-screen flex flex-col">
    <CandybagMainMenu v-if="showMainMenu" />
    <NuxtRouteAnnouncer />
    <div v-if="isLoading" class="flex-1 flex items-center justify-center">
      <div class="text-xl">Loading...</div>
    </div>
    <div v-show="!isLoading" class="flex-1">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import CandybagMainMenu from '@/components/layout/CandybagMainMenu.vue';
import { useRouter } from 'vue-router';
import { computed, ref, onMounted, watch } from 'vue';
import { useUserStore } from '@/stores/userStore';

const router = useRouter();
const userStore = useUserStore();

const isLoading = ref(true);
const isAuthenticated = ref(false);

function goToLogin() {
  router.push('/auth/login');
}

const showMainMenu = computed(() => {
  const path = router.currentRoute.value.path;
  return isAuthenticated.value && path !== '/auth/login' && path !== '/auth/reset-password' && path !== '/auth/signup' && path !== '/';
});

const isPublicRoute = computed(() => {
  const path = router.currentRoute.value.path;
  return path === '/' || path === '/auth/login' || path === '/auth/signup' || path === '/auth/reset-password';
});

const isGameRoute = computed(() => {
  const path = router.currentRoute.value.path;
  return path.startsWith('/games/');
});

watch([isAuthenticated, isLoading], ([authenticated, loading]) => {
  if (!loading && !authenticated && !isPublicRoute.value) {
    router.push('/auth/login');
  }
}, { immediate: false });


onMounted(async () => {
  isLoading.value = true;
  
  await new Promise(resolve => setTimeout(resolve, 500));
  
  try {
    const nuxtApp = useNuxtApp();
    const currentPath = router.currentRoute.value.path;
    
    // Make sure Firebase auth is ready
    if (nuxtApp.$firebaseAuth) {
      const currentUser = nuxtApp.$firebaseAuth.currentUser;
      
      const removeAuthListener = nuxtApp.$firebaseAuth.onAuthStateChanged(async (user: any) => {
        isLoading.value = true;
        const currentPath = router.currentRoute.value.path;
        
        if (user) {
          const token = await user.getIdToken(true);
          if (token) {
            try {
              await userStore.fetchUserInfo();
              isAuthenticated.value = true;
            } catch (error) {
              console.error('Error fetching user data on auth change:', error);
              isAuthenticated.value = true;
            }
          } else {
            isAuthenticated.value = true;
          }
          
          
          if (currentPath === '/auth/login' || currentPath === '/auth/signup' || currentPath === '/auth/reset-password') {
            router.push('/games');
          }
        } else {
          isAuthenticated.value = false;
          
          if (!isPublicRoute.value) {
            router.push('/auth/login');
          }
        }
        
        setTimeout(() => {
          isLoading.value = false;
        }, 200);
      });
      
      if (currentUser) {
        isAuthenticated.value = true;
      } else {
        isAuthenticated.value = false;
        
        if (!isPublicRoute.value) {
          router.push('/auth/login');
        }
      }
    } else {
      setTimeout(() => {
        isAuthenticated.value = false;

        if (!isPublicRoute.value) {
          router.push('/auth/login');
        }
        
        isLoading.value = false;
      }, 1000);
    }
  } catch (error) {
    console.error('Error during authentication setup:', error);
    
    setTimeout(() => {
      isAuthenticated.value = false;
      
      if (!isPublicRoute.value) {
        router.push('/auth/login');
      }
      
      isLoading.value = false;
    }, 500);
  }
});
</script>
