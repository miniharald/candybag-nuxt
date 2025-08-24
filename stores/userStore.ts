import { defineStore } from 'pinia'
import { reactive, computed } from 'vue';
import type { User, UserGameSetting } from '~/types/user';
import type { GamePoint } from '~/types/games';
import { api, ApiError } from '../utils/api';

export const useUserStore = defineStore('user', () => {
  const user = reactive<User>({
    id: '',
    username: '',
    email: '',
    avatar: 1,
    points: {},
    gameSettings: []
  });

  const getUser = computed(() => user)

  function setUser(newUser: User) {
    user.id = newUser.id;
    user.username = newUser.username;
    user.email = newUser.email;
    user.avatar = newUser.avatar;
    user.points = { ...newUser.points };
    user.gameSettings = [...newUser.gameSettings];
  }

  function getAllGameSettings(): Record<string, number> {
    const settings: Record<string, number> = {};
    user.gameSettings.forEach(setting => {
      settings[setting.category.name] = setting.level;
    });
    return settings;
  }

  async function saveAllGameSettings(settings: Record<string, number>) {
    const promises = Object.entries(settings).map(([categoryName, level]) => 
      saveGameSetting(categoryName, level)
    );
    await Promise.all(promises);
  }

  function getGameSetting(categoryName: string): UserGameSetting | undefined {
    return user.gameSettings.find(setting => setting.category.name === categoryName);
  }

  function getLevelForCategory(categoryName: string): number {
    const setting = getGameSetting(categoryName);
    return setting?.level || 1;
  }

  function updateGameSetting(categoryName: string, level: number) {
    const existingIndex = user.gameSettings.findIndex(s => s.category.name === categoryName);
    if (existingIndex !== -1 && user.gameSettings[existingIndex]) {
      user.gameSettings[existingIndex].level = level;
    }
  
  }

  async function saveGameSetting(categoryName: string, level: number) {
    try {
      const res = await api.put('/api/user/game-settings', {
        categoryName,
        level
      });
      
      updateGameSetting(categoryName, level);
      
      return res;
    } catch (e) {
      if (e instanceof ApiError) {
        console.error(`Failed to save ${categoryName} setting:`, e.message, e.statusCode);
        throw new Error(`Failed to save ${categoryName} setting: ${e.message}`);
      } else {
        console.error(`Failed to save ${categoryName} setting:`, e);
        throw new Error(`Failed to save ${categoryName} setting. Please try again.`);
      }
    }
  }


  async function fetchUserInfo() {
    try {
      const userData = await api.get<User>('/api/user/me');
      setUser(userData);
    } catch (e) {
      if (e instanceof ApiError) {
        console.error('Failed to fetch user info:', e.message, e.statusCode);
        if (e.statusCode === 404) {
          throw new Error('User not found in database. Please complete registration.');
        } else if (e.statusCode === 401) {
          throw new Error('Authentication failed. Please log in again.');
        } else {
          throw new Error(`Failed to fetch user info: ${e.message}`);
        }
      } else {
        console.error('Failed to fetch user info:', e);
        throw e;
      }
    }
  }

  async function saveUserToDb(userInfo: { email: string; username: string; avatar: number }) {
    try {
      await api.post('/api/user/create', userInfo);
    } catch (e) {
      if (e instanceof ApiError) {
        console.error('Failed to save user to DB:', e.message, e.statusCode);
      } else {
        console.error('Failed to save user to DB:', e);
      }
    }
  }

  async function addGamePoints(gameId: string, points: number = 1, level: number = 1) {
    try {
      const res = await api.post<GamePoint>('/api/user/game-points', {
        gameId,
        points,
        level
      });
      
      await fetchUserInfo();
      
      return res;
    } catch (e) {
      if (e instanceof ApiError) {
        console.error('Failed to add game points:', e.message, e.statusCode);
        throw new Error(`Failed to add game points: ${e.message}`);
      } else {
        console.error('Failed to add game points:', e);
        throw new Error('Failed to add game points. Please try again.');
      }
    }
  }

  async function getGamePoints(gameId?: string) {
    try {
      const endpoint = gameId ? `/api/user/game-points?gameId=${gameId}` : '/api/user/game-points';
      const res = await api.get<GamePoint[]>(endpoint);
      return res;
    } catch (e) {
      if (e instanceof ApiError) {
        console.error('Failed to fetch game points:', e.message, e.statusCode);
        return [];
      } else {
        console.error('Failed to fetch game points:', e);
        return [];
      }
    }
  }

  async function getUserGameStats() {
    try {
      const res = await api.get<{
        gamePoints: GamePoint[],
        categories: Record<string, Record<string, number>>, 
        totalPoints: number
      }>('/api/user/stats');
      return res;
    } catch (e) {
      if (e instanceof ApiError) {
        console.error('Failed to fetch user game stats:', e.message, e.statusCode);
        return { 
          gamePoints: [],
          categories: {}, 
          totalPoints: 0 
        };
      } else {
        console.error('Failed to fetch user game stats:', e);
        return { 
          gamePoints: [],
          categories: {}, 
          totalPoints: 0 
        };
      }
    }
  }

  return {
    user,
    getUser,
    getGameSetting,
    getLevelForCategory,
    getAllGameSettings,
    saveGameSetting,
    saveAllGameSettings,
    updateGameSetting,
    addGamePoints,
    getGamePoints,
    getUserGameStats,
    fetchUserInfo,
    setUser,
    saveUserToDb
  }
})
