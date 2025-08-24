import { prisma } from '@/server/utils/prismaClient';
import { NotFoundError, ConflictError, ValidationError } from '@/server/utils/errors';
import type { User, UserPoints, PointsByLevel } from '@/types/user';
import type { DbUser, DbPoint } from '@/types/dbUser';

function assignLevelPoints(pointsByCategory: UserPoints, categoryName: string, level: number, value: number) {
  if (!pointsByCategory[categoryName]) {
    pointsByCategory[categoryName] = { level1: 0, level2: 0, level3: 0 };
  }
  if (level === 1) {
    pointsByCategory[categoryName].level1 = value;
  } else if (level === 2) {
    pointsByCategory[categoryName].level2 = value;
  } else if (level === 3) {
    pointsByCategory[categoryName].level3 = value;
  }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const dbUser = await prisma.user.findUnique({
    where: { email },
    include: { 
      points: {
        include: {
          category: true
        }
      }, 
      gameSettings: {
        include: {
          category: true
        }
      }
    },
  });
  
  if (!dbUser) return null;

  if (!dbUser.points || !Array.isArray(dbUser.points)) {
    throw new Error('Invalid user data structure: points not found');
  }

  
  const pointsByCategory: UserPoints = {};
  
  for (const p of dbUser.points) {
    assignLevelPoints(pointsByCategory, p.category.name, p.level, p.value);
  }
  
  return {
    id: dbUser.id,
    username: dbUser.username,
    email: dbUser.email,
    avatar: dbUser.avatar,
    points: pointsByCategory,
    gameSettings: dbUser.gameSettings
  };
}

export async function getUserByFirebaseUid(firebaseUid: string): Promise<User | null> {
  const dbUser = await prisma.user.findUnique({
    where: { id: firebaseUid },
    include: { 
      points: {
        include: {
          category: true
        }
      }, 
      gameSettings: {
        include: {
          category: true
        }
      }
    },
  });
  
  if (!dbUser) return null;

  if (!dbUser.points || !Array.isArray(dbUser.points)) {
    throw new Error('Invalid user data structure: points not found');
  }

  
  const pointsByCategory: UserPoints = {};
  
  for (const p of dbUser.points) {
    assignLevelPoints(pointsByCategory, p.category.name, p.level, p.value);
  }
  
  return {
    id: dbUser.id,
    username: dbUser.username,
    email: dbUser.email,
    avatar: dbUser.avatar,
    points: pointsByCategory,
    gameSettings: dbUser.gameSettings
  };
}

export async function createUser({ email, username, avatar, firebaseUid }: { email: string; username: string; avatar: number; firebaseUid: string }): Promise<User> {
  try {
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { id: firebaseUid }
        ]
      }
    });

    if (existingUser) {
      throw new ConflictError(`User with email ${email} or Firebase UID already exists`);
    }

    const categories = await prisma.gameCategory.findMany({
      where: { isActive: true }
    });

    if (categories.length === 0) {
      throw new Error('No active game categories found');
    }

    const user = await prisma.user.create({
      data: {
        id: firebaseUid,
        email,
        username,
        avatar,
        gameSettings: {
          create: categories.map(category => ({
            categoryId: category.id,
            level: 1,
          }))
        },
        points: {
          create: categories.flatMap(category => [
            { categoryId: category.id, level: 1, value: 0 },
            { categoryId: category.id, level: 2, value: 0 },
            { categoryId: category.id, level: 3, value: 0 },
          ]),
        },
      },
      include: {
        points: {
          include: {
            category: true
          }
        },
        gameSettings: {
          include: {
            category: true
          }
        },
      },
    });
    
    if (!user.points || !user.gameSettings) {
      throw new Error('Failed to create user with required relations');
    }
    
    
    const pointsByCategory: UserPoints = {};
    
    for (const p of user.points) {
      assignLevelPoints(pointsByCategory, p.category.name, p.level, p.value);
    }
    
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      points: pointsByCategory,
      gameSettings: user.gameSettings
    };
  } catch (error) {
    if (error instanceof ConflictError) {
      throw error;
    }
    console.error('Error creating user:', error);
    throw new Error('Failed to create user');
  }
}

