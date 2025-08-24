import { useUserStore } from '../stores/userStore';
import { getGameCategory } from '../constants/gameIds';

export function useGamePoints() {
  const userStore = useUserStore();

  async function awardGamePoints(gameId: string, points: number = 1, level?: number) {
    try {
      const category = getGameCategory(gameId);
      const gameLevel = level || userStore.getLevelForCategory(category);
      
      await userStore.addGamePoints(gameId, points, gameLevel);
      
      return true;
    } catch (error) {
      console.error('Error awarding game points:', error);
      return false;
    }
  }

  async function awardPoints(gameId: string, points: number = 1) {
    return awardGamePoints(gameId, points);
  }

  return {
    awardGamePoints,
    awardPoints
  };
}
