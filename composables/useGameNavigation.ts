import { useRouter } from 'vue-router';

export function useGameNavigation() {
  const router = useRouter();
  function goToGamesMenu() {
    router.push('/games');
  }
  return { goToGamesMenu };
}
