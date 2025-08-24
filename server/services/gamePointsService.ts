import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function addGamePoints(
  userId: string,
  gameId: string,
  level: number,
  pointsToAdd: number = 1
) {
  
  const gameIdNumber = parseInt(gameId);
  
  if (isNaN(gameIdNumber)) {
    throw new Error(`Invalid game ID: '${gameId}' is not a valid number`);
  }

  
  const game = await prisma.game.findUnique({
    where: { id: gameIdNumber }
  });

  if (!game) {
    throw new Error(`Game with ID '${gameId}' not found`);
  }

  
  const gamePoint = await prisma.gamePoint.upsert({
    where: {
      userId_gameId_level: {
        userId,
        gameId: gameIdNumber,
        level
      }
    },
    update: {
      value: {
        increment: pointsToAdd
      },
      lastPlayed: new Date()
    },
    create: {
      userId,
      gameId: gameIdNumber,
      level,
      value: pointsToAdd,
      lastPlayed: new Date()
    },
    include: {
      game: {
        include: {
          category: true
        }
      }
    }
  });

  return gamePoint;
}

export async function getUserGamePoints(userId: string) {
  return await prisma.gamePoint.findMany({
    where: { userId },
    include: {
      game: {
        include: {
          category: true
        }
      }
    },
    orderBy: [
      { game: { category: { name: 'asc' } } },
      { game: { sortOrder: 'asc' } },
      { level: 'asc' }
    ]
  });
}

export async function getUserGamePointsByCategory(userId: string, categoryName: string) {
  return await prisma.gamePoint.findMany({
    where: {
      userId,
      game: {
        category: {
          name: categoryName
        }
      }
    },
    include: {
      game: {
        include: {
          category: true
        }
      }
    },
    orderBy: [
      { game: { sortOrder: 'asc' } },
      { level: 'asc' }
    ]
  });
}

export async function getTopPerformingGames(userId: string, limit: number = 5) {
  const gamePoints = await prisma.gamePoint.findMany({
    where: { userId },
    include: {
      game: {
        include: {
          category: true
        }
      }
    },
    orderBy: {
      value: 'desc'
    },
    take: limit
  });

  return gamePoints;
}

export async function getRecentlyPlayedGames(userId: string, limit: number = 5) {
  const gamePoints = await prisma.gamePoint.findMany({
    where: { userId },
    include: {
      game: {
        include: {
          category: true
        }
      }
    },
    orderBy: {
      lastPlayed: 'desc'
    },
    take: limit
  });

  return gamePoints;
}

export async function getCategorySummaries(userId: string) {
  const gamePoints = await prisma.gamePoint.findMany({
    where: { userId },
    include: {
      game: {
        include: {
          category: true
        }
      }
    },
    orderBy: [
      { game: { category: { name: 'asc' } } },
      { level: 'asc' }
    ]
  });

  
  const categoryTotals: Record<string, Record<string, number>> = {};
  
  gamePoints.forEach(point => {
    const categoryName = point.game.category.name;
    const levelKey = `level${point.level}`;
    
    if (!categoryTotals[categoryName]) {
      categoryTotals[categoryName] = {
        level1: 0,
        level2: 0,
        level3: 0
      };
    }
    
    categoryTotals[categoryName][levelKey] = (categoryTotals[categoryName][levelKey] || 0) + point.value;
  });

  return categoryTotals;
}

export async function getTotalUserPoints(userId: string) {
  const result = await prisma.gamePoint.aggregate({
    where: { userId },
    _sum: {
      value: true
    }
  });

  return result._sum.value || 0;
}
