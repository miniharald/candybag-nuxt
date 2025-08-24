<template>
  <div class="flex flex-col items-center min-h-screen bg-candybag-blue-700 text-candybag-neutral-100 p-8">
    <CandybagPageHeader 
      title="Statistik" 
      subtitle="Se alla dina godisbitar och framsteg" 
    />
    <div v-if="isLoading || !userStore.getUser?.id" class="flex items-center justify-center">
      <CandybagCard v-if="isLoading" class="text-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
        <p>Laddar statistik...</p>
      </CandybagCard>
      <CandybagCard v-else class="text-center">
        <h2 class="text-2xl font-bold mb-4">Ingen användardata</h2>
        <p class="mb-4">Du behöver logga in eller skapa en användare för att se statistik.</p>
        <CandybagButton @click="goBack" class="bg-pink-600 hover:bg-pink-700">
          Tillbaka till hemskärmen
        </CandybagButton>
      </CandybagCard>
    </div>
    <div v-else class="w-full max-w-4xl">
      <!-- Visual Candybag Total Points Summary -->
      <CandybagCard class="mb-8">
        <div class="text-center">
          <h2 class="text-2xl font-bold mb-4">Din godispåse</h2>
          <div class="flex flex-col items-center">
            <!-- Candy Bag Container -->
            <div class="relative candy-bag p-4 rounded-b-3xl border-2 border-amber-600 bg-amber-100/10 min-h-[180px] w-[280px] mb-2">
              <!-- Candy Bag Pattern -->
              <div class="candy-bag-pattern"></div>
              
              <!-- Candy icons based on points -->
              <div class="flex flex-wrap justify-center items-center px-2 pt-4 pb-10 relative" style="min-height: 140px;">
                <template v-if="totalPoints > 0">
                  <template v-for="(candy, index) in userCandyInventory.slice(0, 30)" :key="index">
                    <img 
                      :src="`/img/candy/${candy.gameId}-${candy.level}.webp`" 
                      :alt="`Candy from game ${candy.gameId} level ${candy.level}`"
                      class="max-w-[32px] max-h-[32px] object-contain candy-item"
                      :style="{
                        transform: `rotate(${(index * 47) % 360}deg)`,
                        margin: `${(index * 3) % 8}px`,
                        '--n': index % 5,
                        position: index > 15 ? 'relative' : 'static',
                        zIndex: index > 15 ? 1 : 0
                      }"
                    />
                  </template>
                  <!-- Move the +more text inside the bag, right-aligned at the bottom -->
                  <div v-if="totalPoints > 30" class="absolute bottom-1 right-2 text-right z-10">
                    <span class="bg-candybag-blue-700/80 text-candybag-neutral-100 text-xs px-1 py-0.5 rounded">
                      + {{ totalPoints - 30 }} mer i påsen
                    </span>
                  </div>
                </template>
                <div v-else class="flex items-center justify-center h-full w-full text-center text-candybag-neutral-300">
                  <p>Inga godisbitar än...<br>Spela spel för att tjäna godisbitar!</p>
                </div>
              </div>
            </div>
            
            <!-- Total Points Text -->
            <div class="mt-2">
              <span class="text-3xl font-bold text-amber-400">{{ totalPoints }} godisbitar</span>
            </div>
          </div>
        </div>
      </CandybagCard>
      <CandybagCard class="mb-8">
        <div class="px-2">
          <h2 class="text-2xl font-bold mb-6 text-center">Kategoristatistik</h2>
          
          <div v-if="gamePointsLoading" class="py-8 text-center">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mx-auto mb-4"></div>
            <p>Laddar kategoristatistik...</p>
          </div>
          
          <div v-else-if="categoriesWithActualPoints.length > 0" class="w-full overflow-x-auto rounded-lg">
            <table class="w-full min-w-full table-auto border-collapse">
              <thead>
                <tr class="bg-candybag-neutral-700 text-left border-b-2 border-amber-600">
                  <th class="px-4 py-3 cursor-pointer rounded-tl-lg w-1/4" @click="sortCategoriesBy('name')">
                    <div class="flex items-center gap-1">
                      <span>Kategori</span>
                      <div class="w-4 h-4 inline-flex items-center justify-center">
                        <Icon v-if="categorySortField === 'name'" :name="categorySortIcon" class="text-amber-400" />
                      </div>
                    </div>
                  </th>
                  <th class="px-4 py-3 cursor-pointer text-center w-1/6" @click="sortCategoriesBy('level1')">
                    <div class="flex items-center justify-center gap-1">
                      <span>Nivå 1</span>
                      <div class="w-4 h-4 inline-flex items-center justify-center">
                        <Icon v-if="categorySortField === 'level1'" :name="categorySortIcon" class="text-amber-400" />
                      </div>
                    </div>
                  </th>
                  <th class="px-4 py-3 cursor-pointer text-center w-1/6" @click="sortCategoriesBy('level2')">
                    <div class="flex items-center justify-center gap-1">
                      <span>Nivå 2</span>
                      <div class="w-4 h-4 inline-flex items-center justify-center">
                        <Icon v-if="categorySortField === 'level2'" :name="categorySortIcon" class="text-amber-400" />
                      </div>
                    </div>
                  </th>
                  <th class="px-4 py-3 cursor-pointer text-center w-1/6" @click="sortCategoriesBy('level3')">
                    <div class="flex items-center justify-center gap-1">
                      <span>Nivå 3</span>
                      <div class="w-4 h-4 inline-flex items-center justify-center">
                        <Icon v-if="categorySortField === 'level3'" :name="categorySortIcon" class="text-amber-400" />
                      </div>
                    </div>
                  </th>
                  <th class="px-4 py-3 cursor-pointer text-center rounded-tr-lg w-1/4" @click="sortCategoriesBy('totalPoints')">
                    <div class="flex items-center justify-center gap-1">
                      <span>Totalt</span>
                      <div class="w-4 h-4 inline-flex items-center justify-center">
                        <Icon v-if="categorySortField === 'totalPoints'" :name="categorySortIcon" class="text-amber-400" />
                      </div>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(category, index) in sortedCategoriesWithPoints" :key="category.name" 
                    :class="[
                      'border-t border-candybag-neutral-700 hover:bg-candybag-neutral-700',
                      index % 2 === 0 ? 'bg-candybag-neutral-800' : 'bg-candybag-neutral-800/50'
                    ]">
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-2">
                      <Icon :name="getCategoryIcon(category.name)" class="w-6 h-6 text-amber-400" />
                      <span class="font-medium">{{ category.name }}</span>
                    </div>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <span class="font-medium" :class="(category.levels[0] && category.levels[0].points > 0) ? 'text-amber-400' : 'text-gray-500'">
                      {{ category.levels[0]?.points || 0 }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <span class="font-medium" :class="(category.levels[1] && category.levels[1].points > 0) ? 'text-amber-400' : 'text-gray-500'">
                      {{ category.levels[1]?.points || 0 }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <span class="font-medium" :class="(category.levels[2] && category.levels[2].points > 0) ? 'text-amber-400' : 'text-gray-500'">
                      {{ category.levels[2]?.points || 0 }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <span class="font-bold text-amber-400">{{ category.totalPoints }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div v-else class="text-center text-gray-400 py-8">
            <div class="text-4xl mb-4">🎯</div>
            <p>Inga kategorier med poäng än!</p>
            <p class="text-sm mt-2">Spela spel för att se detaljerad statistik här.</p>
          </div>
        </div>
      </CandybagCard>
      
      <CandybagCard class="mb-8">
        <div class="px-2">
          <h2 class="text-2xl font-bold mb-6 text-center">Spelstatistik</h2>
          
          <div v-if="gamePointsLoading" class="py-8 text-center">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mx-auto mb-4"></div>
            <p>Laddar spelstatistik...</p>
          </div>
          
          <div v-else-if="gamePointsData.length > 0" class="w-full overflow-x-auto rounded-lg">
            <table class="w-full min-w-full table-auto border-collapse">
              <thead>
                <tr class="bg-candybag-neutral-700 text-left border-b-2 border-amber-600">
                  <th class="px-4 py-3 cursor-pointer rounded-tl-lg w-1/4" @click="sortBy('gameName')">
                    <div class="flex items-center gap-1">
                      <span>Spel</span>
                      <div class="w-4 h-4 inline-flex items-center justify-center">
                        <Icon v-if="sortField === 'gameName'" :name="sortIcon" class="text-amber-400" />
                      </div>
                    </div>
                  </th>
                  <th class="px-4 py-3 cursor-pointer text-center w-1/12" @click="sortBy('level1')">
                    <div class="flex items-center justify-center gap-1">
                      <span>Nivå 1</span>
                      <div class="w-4 h-4 inline-flex items-center justify-center">
                        <Icon v-if="sortField === 'level1'" :name="sortIcon" class="text-amber-400" />
                      </div>
                    </div>
                  </th>
                  <th class="px-4 py-3 cursor-pointer text-center w-1/12" @click="sortBy('level2')">
                    <div class="flex items-center justify-center gap-1">
                      <span>Nivå 2</span>
                      <div class="w-4 h-4 inline-flex items-center justify-center">
                        <Icon v-if="sortField === 'level2'" :name="sortIcon" class="text-amber-400" />
                      </div>
                    </div>
                  </th>
                  <th class="px-4 py-3 cursor-pointer text-center w-1/12" @click="sortBy('level3')">
                    <div class="flex items-center justify-center gap-1">
                      <span>Nivå 3</span>
                      <div class="w-4 h-4 inline-flex items-center justify-center">
                        <Icon v-if="sortField === 'level3'" :name="sortIcon" class="text-amber-400" />
                      </div>
                    </div>
                  </th>
                  <th class="px-4 py-3 cursor-pointer text-center w-1/12" @click="sortBy('totalPoints')">
                    <div class="flex items-center justify-center gap-1">
                      <span>Totalt</span>
                      <div class="w-4 h-4 inline-flex items-center justify-center">
                        <Icon v-if="sortField === 'totalPoints'" :name="sortIcon" class="text-amber-400" />
                      </div>
                    </div>
                  </th>
                  <th class="px-4 py-3 cursor-pointer text-center rounded-tr-lg w-1/5" @click="sortBy('lastPlayed')">
                    <div class="flex items-center justify-center gap-1">
                      <span>Senast spelad</span>
                      <div class="w-4 h-4 inline-flex items-center justify-center">
                        <Icon v-if="sortField === 'lastPlayed'" :name="sortIcon" class="text-amber-400" />
                      </div>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(gameData, index) in sortedGamePointsData" :key="gameData.gameId" 
                    :class="[
                      'border-t border-candybag-neutral-700 hover:bg-candybag-neutral-700',
                      index % 2 === 0 ? 'bg-candybag-neutral-800' : 'bg-candybag-neutral-800/50'
                    ]">
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-2">
                      <Icon :name="getGameIcon(gameData.gameId)" class="w-6 h-6 text-amber-400" />
                      <span class="font-medium">{{ gameData.gameName }}</span>
                    </div>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <div class="flex items-center justify-center gap-2">
                      <img 
                        v-if="(gameData.levelPoints[1] || 0) > 0" 
                        :src="getGameCandyImage(gameData.gameId, 1)" 
                        class="max-w-[24px] max-h-[24px] object-contain" 
                        alt="Level 1 Candy" 
                      />
                      <span class="font-medium" :class="(gameData.levelPoints[1] || 0) > 0 ? 'text-amber-400' : 'text-gray-500'">
                        {{ gameData.levelPoints[1] || 0 }}
                      </span>
                    </div>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <div class="flex items-center justify-center gap-2">
                      <img 
                        v-if="(gameData.levelPoints[2] || 0) > 0" 
                        :src="getGameCandyImage(gameData.gameId, 2)" 
                        class="max-w-[24px] max-h-[24px] object-contain" 
                        alt="Level 2 Candy" 
                      />
                      <span class="font-medium" :class="(gameData.levelPoints[2] || 0) > 0 ? 'text-amber-400' : 'text-gray-500'">
                        {{ gameData.levelPoints[2] || 0 }}
                      </span>
                    </div>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <div class="flex items-center justify-center gap-2">
                      <img 
                        v-if="(gameData.levelPoints[3] || 0) > 0" 
                        :src="getGameCandyImage(gameData.gameId, 3)" 
                        class="max-w-[24px] max-h-[24px] object-contain" 
                        alt="Level 3 Candy" 
                      />
                      <span class="font-medium" :class="(gameData.levelPoints[3] || 0) > 0 ? 'text-amber-400' : 'text-gray-500'">
                        {{ gameData.levelPoints[3] || 0 }}
                      </span>
                    </div>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <span class="font-bold text-amber-400">{{ gameData.totalPoints }}</span>
                  </td>
                  <td class="px-4 py-3 text-center text-sm">
                    {{ gameData.lastPlayed ? formatDate(gameData.lastPlayed) : 'Aldrig' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div v-else class="text-center text-gray-400 py-8">
            <div class="text-4xl mb-4">🎯</div>
            <p>Inga spelspecifika poäng än!</p>
            <p class="text-sm mt-2">Spela spel för att se detaljerad statistik här.</p>
          </div>
        </div>
      </CandybagCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '~/stores/userStore';
import { useGamesStore } from '~/stores/gamesStore';
import { GameId } from '~/constants/gameIds';
import type { GamePoint } from '~/types/games';
import CandybagPageHeader from '~/components/ui/CandybagPageHeader.vue';
import CandybagCard from '~/components/ui/CandybagCard.vue';
import CandybagButton from '~/components/ui/CandybagButton.vue';

const router = useRouter();
const userStore = useUserStore();
const gamesStore = useGamesStore();

const isLoading = ref(true);
const gamePointsLoading = ref(true);
const sortField = ref('totalPoints');
const sortDirection = ref('desc');
const categorySortField = ref('totalPoints');
const categorySortDirection = ref('desc');
const categoryPointsData = ref<{
  categories: Record<string, Record<string, number>>;
  totalPoints: number;
}>({ categories: {}, totalPoints: 0 });
const gamePointsData = ref<Array<{
  gameId: string;
  gameName: string;
  totalPoints: number;
  levelPoints: Record<number, number>;
  lastPlayed?: Date;
  icon?: string;
}>>([]);

const rawTotalPoints = ref(0);

const totalPoints = computed(() => {
  if (rawTotalPoints.value > 0) {
    return rawTotalPoints.value;
  }
  
  return gamePointsData.value.reduce((sum, game) => sum + game.totalPoints, 0);
});

const userCandyInventory = computed(() => {
  const inventory: Array<{gameId: string, level: number}> = [];
  
  gamePointsData.value.forEach(game => {
    Object.entries(game.levelPoints).forEach(([level, points]) => {
      const levelNum = parseInt(level);
      for (let i = 0; i < points; i++) {
        inventory.push({
          gameId: game.gameId,
          level: levelNum
        });
      }
    });
  });
  
  const shuffledInventory = [...inventory];
  for (let i = shuffledInventory.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = shuffledInventory[i];
    shuffledInventory[i] = shuffledInventory[j] || {gameId: '1', level: 1};
    shuffledInventory[j] = temp || {gameId: '1', level: 1};
  }
  
  return shuffledInventory;
});
const categoriesWithPoints = computed(() => {
  const gameCategories = gamesStore.gameCategories || [];
  const categoryPoints = categoryPointsData.value.categories;
  
  return gameCategories.map(category => {
    const categoryPointsData = categoryPoints[category.name];
    
    const levels = [
      { level: 1, points: categoryPointsData?.level1 || 0 },
      { level: 2, points: categoryPointsData?.level2 || 0 },
      { level: 3, points: categoryPointsData?.level3 || 0 }
    ];
    
    const totalPoints = levels.reduce((sum, levelData) => sum + levelData.points, 0);
    
    return {
      ...category,
      levels,
      totalPoints
    };
  });
});

const categoriesWithActualPoints = computed(() => {
  return categoriesWithPoints.value.filter(category => category.totalPoints > 0);
});

const sortIcon = computed(() => {
  return sortDirection.value === 'asc' ? 'mdi:arrow-up' : 'mdi:arrow-down';
});

const categorySortIcon = computed(() => {
  return categorySortDirection.value === 'asc' ? 'mdi:arrow-up' : 'mdi:arrow-down';
});

const sortedCategoriesWithPoints = computed(() => {
  return [...categoriesWithActualPoints.value].sort((a, b) => {
    if (categorySortField.value === 'name') {
      const valueA = a.name.toLowerCase();
      const valueB = b.name.toLowerCase();
      return categorySortDirection.value === 'asc' 
        ? valueA.localeCompare(valueB) 
        : valueB.localeCompare(valueA);
    } 
    else if (['level1', 'level2', 'level3'].includes(categorySortField.value)) {
      const level = parseInt(categorySortField.value.replace('level', ''));
      const valueA = a.levels[level - 1]?.points || 0;
      const valueB = b.levels[level - 1]?.points || 0;
      return categorySortDirection.value === 'asc' ? valueA - valueB : valueB - valueA;
    } 
    else {
      const valueA = a.totalPoints;
      const valueB = b.totalPoints;
      return categorySortDirection.value === 'asc' ? valueA - valueB : valueB - valueA;
    }
  });
});

const sortedGamePointsData = computed(() => {
  return [...gamePointsData.value].sort((a, b) => {
    if (sortField.value === 'gameName') {
      const valueA = a.gameName.toLowerCase();
      const valueB = b.gameName.toLowerCase();
      return sortDirection.value === 'asc' 
        ? valueA.localeCompare(valueB) 
        : valueB.localeCompare(valueA);
    } 
    else if (sortField.value === 'lastPlayed') {
      const valueA = a.lastPlayed ? new Date(a.lastPlayed).getTime() : 0;
      const valueB = b.lastPlayed ? new Date(b.lastPlayed).getTime() : 0;
      return sortDirection.value === 'asc' ? valueA - valueB : valueB - valueA;
    } 
    else if (['level1', 'level2', 'level3'].includes(sortField.value)) {
      const level = parseInt(sortField.value.replace('level', ''));
      const valueA = a.levelPoints[level] || 0;
      const valueB = b.levelPoints[level] || 0;
      return sortDirection.value === 'asc' ? valueA - valueB : valueB - valueA;
    } 
    else {
      const valueA = a.totalPoints;
      const valueB = b.totalPoints;
      return sortDirection.value === 'asc' ? valueA - valueB : valueB - valueA;
    }
  });
});

function sortBy(field: string) {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortField.value = field;
    sortDirection.value = field === 'gameName' ? 'asc' : 'desc';
  }
}

function sortCategoriesBy(field: string) {
  if (categorySortField.value === field) {
    categorySortDirection.value = categorySortDirection.value === 'asc' ? 'desc' : 'asc';
  } else {
    categorySortField.value = field;
    categorySortDirection.value = field === 'name' ? 'asc' : 'desc';
  }
}


function getGameCandyImage(gameId: string, level: number): string {
  return `/img/candy/${gameId}-${level}.webp`;
}

function getGameIcon(gameId: string): string {
  switch (gameId) {
    case GameId.HUNT:
      return 'mdi:numeric-1-box';
    case GameId.JOURNEY:
      return 'mdi:calculator';
    case GameId.CROCODILE:
      return 'mdi:greater-than';
    case GameId.HANGMAN:
      return 'mdi:alpha-a-box';
    case GameId.SPELL:
      return 'mdi:alphabetical';
    case GameId.CATEGORIZE:
      return 'mdi:folder';
    default:
      return 'mdi:gamepad-variant';
  }
}

function getCategoryIcon(categoryId: string): string {
  switch (categoryId) {
    case 'math':
      return 'mdi:calculator-variant';
    case 'reading':
      return 'mdi:book-open-variant';
    case 'spelling':
      return 'mdi:alphabetical';
    default:
      return 'mdi:shape';
  }
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('sv-SE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date));
}

function goBack() {
  router.push('/');
}

watch(() => userStore.getUser?.id, async (userId) => {
  if (userId) {
    await loadAllData();
  }
});

function processGamePointsData(gamePoints: GamePoint[]) {
  if (!gamePoints || gamePoints.length === 0) {
    gamePointsData.value = [];
    return;
  }
  
  const gamePointsMap = new Map<number, {
    gameId: string;
    gameName: string;
    totalPoints: number;
    levelPoints: Record<number, number>;
    lastPlayed?: Date;
    icon?: string;
  }>();
  
  gamePoints.forEach(point => {
    const gameId = point.gameId;
    if (!gamePointsMap.has(gameId)) {
      gamePointsMap.set(gameId, {
        gameId: gameId.toString(),
        gameName: point.game?.name || `Game ${gameId}`,
        totalPoints: 0,
        levelPoints: {},
        lastPlayed: point.lastPlayed,
        icon: point.game?.icon || 'mdi:gamepad-variant'
      });
    }
    
    const gameData = gamePointsMap.get(gameId)!;
    gameData.totalPoints += point.value;
    gameData.levelPoints[point.level] = (gameData.levelPoints[point.level] || 0) + point.value;
    
    if (!gameData.lastPlayed || new Date(point.lastPlayed) > new Date(gameData.lastPlayed)) {
      gameData.lastPlayed = point.lastPlayed;
    }
  });
  
  gamePointsData.value = Array.from(gamePointsMap.values());
}

async function loadAllData() {
  try {
    isLoading.value = true;
    gamePointsLoading.value = true;
    
    if (!gamesStore.gameCategories || gamesStore.gameCategories.length === 0) {
      await gamesStore.fetchGameCategories();
    }
    
    const stats = await userStore.getUserGameStats();
    
    categoryPointsData.value = {
      categories: stats.categories,
      totalPoints: stats.totalPoints
    };
    
    rawTotalPoints.value = stats.totalPoints;
    
    processGamePointsData(stats.gamePoints);
    
  } catch (error) {
    console.error('Error loading statistics:', error);
  } finally {
    isLoading.value = false;
    gamePointsLoading.value = false;
  }
}

onMounted(async () => {
  try {
    try {
      await userStore.fetchUserInfo();
    } catch (error) {
      console.warn('Failed to fetch user info, might not be logged in:', error);
    }
    
    if (userStore.getUser?.id) {
      await loadAllData();
    } else {
      isLoading.value = false;
    }
  } catch (error) {
    console.error('Error in onMounted:', error);
    isLoading.value = false;
  }
});
</script>

<style scoped>
.candy-bag {
  position: relative;
  overflow: hidden;
  box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.2);
}

.candy-bag::before {
  content: "";
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  width: 70%;
  height: 30px;
  border: 2px solid #d97706; /* amber-600 */
  border-bottom: none;
  border-radius: 50% 50% 0 0;
}

.candy-bag-pattern {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  opacity: 0.1;
  background-image: 
    linear-gradient(45deg, #d97706 25%, transparent 25%), 
    linear-gradient(-45deg, #d97706 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #d97706 75%),
    linear-gradient(-45deg, transparent 75%, #d97706 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
  pointer-events: none;
  z-index: 0;
}

.candy-item {
  animation: float 3s infinite ease-in-out;
  animation-delay: calc(var(--n) * 0.5s);
  transition: transform 0.3s ease;
}

.candy-item:hover {
  transform: scale(1.2) rotate(calc(var(--n) * 30deg)) !important;
  z-index: 10;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(calc(var(--n) * 30deg));
  }
  50% {
    transform: translateY(-5px) rotate(calc(var(--n) * 30deg));
  }
}
</style>
