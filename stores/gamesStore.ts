import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Word, WordGroup, Game } from '~/types/games';
import type { GameCategory } from '~/types/user';
import type { 
  MathProblemResponse, 
  MathProblem, 
  MathProblemChallenge,
  GameSessionValidationResponse, 
  GameSessionValidation 
} from '~/types/api';
import { api, ApiError } from '../utils/api';

export const useGamesStore = defineStore('games', () => {
  const words = ref<Word[]>([]);
  const gameCategories = ref<GameCategory[]>([]);
  const wordGroups = ref<WordGroup[]>([]);
  const games = ref<Game[]>([]);

  const wordsWithImages = computed(() => 
    words.value.filter(word => word.hasImage)
  );

  
  const writingGames = computed(() => 
    games.value.filter(game => game.category.name === 'spelling')
  );
  
  const mathGames = computed(() => 
    games.value.filter(game => game.category.name === 'math')
  );
  
  const readingGames = computed(() => 
    games.value.filter(game => game.category.name === 'reading')
  );

  
  const getGamesByCategory = computed(() => (categoryName: string) => 
    games.value.filter(game => game.category.name === categoryName)
  );

  function setWords(newWords: Word[]) {
    words.value = newWords;
  }

  function setGameCategories(categories: GameCategory[]) {
    gameCategories.value = categories;
  }

  function setWordGroups(groups: WordGroup[]) {
    wordGroups.value = groups;
  }

  function setGames(newGames: Game[]) {
    games.value = newGames;
  }

  async function fetchGameCategories(): Promise<void> {
    try {
      const response = await api.get<GameCategory[]>('/api/game-categories');
      setGameCategories(response);
    } catch (e) {
      if (e instanceof ApiError) {
        console.error('Failed to fetch game categories:', e.message, e.statusCode);
      } else {
        console.error('Failed to fetch game categories:', e);
      }
    }
  }

  
  async function fetchGameData(): Promise<void> {
    try {
      
      const [categoriesResponse, gamesResponse] = await Promise.all([
        api.get<GameCategory[]>('/api/game-categories'),
        api.get<{ games: Game[] }>('/api/games')
      ]);
      
      setGameCategories(categoriesResponse);
      setGames(gamesResponse.games);
    } catch (e) {
      if (e instanceof ApiError) {
        console.error('Failed to fetch game data:', e.message, e.statusCode);
      } else {
        console.error('Failed to fetch game data:', e);
      }
    }
  }

  async function fetchWordGroups(): Promise<void> {
    try {
      const res = await api.get<{ groups: WordGroup[] }>('/api/word-groups');
      setWordGroups(res.groups);
    } catch (e) {
      if (e instanceof ApiError) {
        console.error('Failed to fetch word groups:', e.message, e.statusCode);
      } else {
        console.error('Failed to fetch word groups:', e);
      }
    }
  }

  async function fetchWordsByLevel(level: number): Promise<void> {
    try {
      const res = await api.get<{ words: Word[] }>(`/api/words?level=${level}`);
      setWords(res.words);
    } catch (e) {
      if (e instanceof ApiError) {
        console.error('Failed to fetch words from backend:', e.message, e.statusCode);
      } else {
        console.error('Failed to fetch words from backend:', e);
      }
    }
  }

  async function fetchGames(): Promise<void> {
    try {
      const response = await api.get<{ games: Game[] }>('/api/games');
      setGames(response.games);
    } catch (e) {
      if (e instanceof ApiError) {
        console.error('Failed to fetch games:', e.message, e.statusCode);
      } else {
        console.error('Failed to fetch games:', e);
      }
    }
  }

  async function fetchGamesByCategory(categoryName: string): Promise<void> {
    try {
      const res = await api.get<{ games: Game[] }>(`/api/games?category=${categoryName}`);
      setGames(res.games);
    } catch (e) {
      if (e instanceof ApiError) {
        console.error('Failed to fetch games by category:', e.message, e.statusCode);
      } else {
        console.error('Failed to fetch games by category:', e);
      }
    }
  }

  const wordGroupsWithEnoughWords = computed(() => 
    wordGroups.value.filter(group => 
      words.value.filter(word => word.group.id === group.id).length >= 3
    )
  );

  
  async function generateMathProblem(level: number, gameType: string): Promise<MathProblemChallenge> {
    try {
      const res: MathProblemResponse = await api.post(
        '/api/games/math/generate-problem',
        { level, gameType }
      );
      if (res.success && res.data) {
        return res.data;
      } else {
        throw new Error(res.error || 'Failed to generate math problem');
      }
    } catch (e) {
      console.error('Error generating math problem:', e);
      throw e;
    }
  }

  
  async function validateMathAnswer(
    problemId: string, 
    userAnswer: number, 
    gameType: string, 
    level: number
  ): Promise<GameSessionValidation> {
    try {
      const res: GameSessionValidationResponse = await api.post(
        '/api/games/math/validate-answer',
        { problemId, userAnswer, gameType, level }
      );
      if (res.success && res.data) {
        return res.data;
      } else {
        throw new Error(res.error || 'Failed to validate answer');
      }
    } catch (e) {
      console.error('Error validating answer:', e);
      throw e;
    }
  }

  
  async function validateGameSession(gameId: string, userAnswer: number, sessionData: MathProblem): Promise<GameSessionValidation> {
    try {
      const res: GameSessionValidationResponse = await api.post(
        '/api/games/session/validate',
        { gameId, userAnswer, sessionData }
      );
      if (res.success && res.data) {
        return res.data;
      } else {
        throw new Error(res.error || 'Failed to validate game session');
      }
    } catch (e) {
      console.error('Error validating game session:', e);
      throw e;
    }
  }

  return { 
    
    words, 
    gameCategories, 
    wordGroups,
    games,
    
    wordsWithImages,
    writingGames, 
    mathGames, 
    readingGames,
    getGamesByCategory,
    wordGroupsWithEnoughWords,
    
    setWords, 
    setGameCategories,
    setWordGroups,
    setGames,
    fetchWordsByLevel,
    fetchGameCategories,
    fetchWordGroups,
    fetchGames,
    fetchGamesByCategory,
  fetchGameData,
    generateMathProblem,
  validateMathAnswer,
  validateGameSession,
  };
});
