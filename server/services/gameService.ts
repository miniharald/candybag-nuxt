import { prisma } from '~/server/utils/prismaClient';
import { v4 as uuidv4 } from 'uuid';
import type { MathProblem, MathProblemChallenge } from '~/types/api';

export type Game = {
  id: number;
  identifier: string;
  name: string;
  description: string;
  icon: string;
  route: string;
  categoryId: number;
  category: {
    id: number;
    name: string;
    displayName: string;
  };
  isActive: boolean;
  sortOrder: number;
};

export async function getAllGames(): Promise<Game[]> {
  try {
    const dbGames = await prisma.game.findMany({
      where: { isActive: true },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            displayName: true
          }
        }
      },
      orderBy: [
        { category: { name: 'asc' } },
        { sortOrder: 'asc' }
      ]
    });

    return dbGames.map(game => ({
      id: game.id,
      identifier: game.identifier,
      name: game.name,
      description: game.description,
      icon: game.icon,
      route: game.route,
      categoryId: game.categoryId,
      category: game.category,
      isActive: game.isActive,
      sortOrder: game.sortOrder
    }));
  } catch (error) {
    console.error('Error fetching games:', error);
    throw new Error('Failed to fetch games');
  }
}

export async function getGamesByCategory(categoryName: string): Promise<Game[]> {
  try {
    const dbGames = await prisma.game.findMany({
      where: {
        isActive: true,
        category: {
          name: categoryName,
          isActive: true
        }
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            displayName: true
          }
        }
      },
      orderBy: { sortOrder: 'asc' }
    });

    return dbGames.map(game => ({
      id: game.id,
      identifier: game.identifier,
      name: game.name,
      description: game.description,
      icon: game.icon,
      route: game.route,
      categoryId: game.categoryId,
      category: game.category,
      isActive: game.isActive,
      sortOrder: game.sortOrder
    }));
  } catch (error) {
    console.error('Error fetching games by category:', error);
    throw new Error(`Failed to fetch games for category: ${categoryName}`);
  }
}

export async function getMathProblem(level: number, gameType: string): Promise<{ nr1: number; nr2: number; operation: string; answer: number }> {
  
  let nr1 = 1, nr2 = 1, operation = '+', answer = 2;
  
  if (!gameType) {
    console.error('Game type is missing');
    throw new Error('Game type is required');
  }
  
  if (gameType === 'hunt' || gameType === 'journey' || gameType === 'crocodile') {
    const safeLevel = Math.max(1, Math.floor(level || 1));
    
    switch (safeLevel) {
      case 1:
        nr1 = Math.floor(Math.random() * 10) + 1;
        nr2 = Math.floor(Math.random() * 10) + 1;
        operation = '+';
        answer = nr1 + nr2;
        break;
      case 2:
        operation = Math.random() > 0.5 ? '+' : '-';
        
        if (operation === '+' || operation === '-') {
          const minNum = 10;
          const maxNum = 99;
          nr1 = Math.floor(Math.random() * (maxNum - minNum + 1)) + minNum;
          nr2 = Math.floor(Math.random() * (maxNum - minNum + 1)) + minNum;
          
          if (operation === '-' && nr1 < nr2) {
            const temp = nr1;
            nr1 = nr2;
            nr2 = temp;
          }
          
          answer = operation === '+' ? nr1 + nr2 : nr1 - nr2;
        } else {
          nr1 = Math.floor(Math.random() * 10) + 1;
          nr2 = Math.floor(Math.random() * 10) + 1;
          answer = nr1 + nr2;
        }
        break;
      case 3:
        const ops = ['+', '-', '*', '/'];
        operation = ops[Math.floor(Math.random() * ops.length)];
        
        switch (operation) {
          case '+': 
          case '-': 
            nr1 = Math.floor(Math.random() * 900) + 100;
            nr2 = Math.floor(Math.random() * 900) + 100;
            
            if (operation === '-' && nr2 > nr1) {
              const temp = nr1;
              nr1 = nr2;
              nr2 = temp;
            }
            
            answer = operation === '+' ? nr1 + nr2 : nr1 - nr2;
            break;
            
          case '*': 
            if (Math.random() > 0.5) {
              nr1 = Math.floor(Math.random() * 90) + 10;
              nr2 = Math.floor(Math.random() * 9) + 1;
            } else {
              nr1 = Math.floor(Math.random() * 9) + 1;
              nr2 = Math.floor(Math.random() * 90) + 10;
            }
            answer = nr1 * nr2;
            break;
            
          case '/': 
            nr2 = Math.floor(Math.random() * 9) + 1;
            
            
            const maxQuotient = 99 / Math.max(1, nr2);
            const quotient = Math.floor(Math.random() * Math.floor(maxQuotient)) + 1;
            
            nr1 = nr2 * quotient;
            
            
            if (nr1 < 10) {
              nr2 = Math.min(9, Math.floor(99 / Math.max(1, quotient)));
              nr1 = nr2 * quotient;
            }
            
            answer = quotient;
            break;
        }
        break;
      default:
        nr1 = 1; nr2 = 1; operation = '+'; answer = 2;
    }
  }
  
  return { nr1, nr2, operation, answer };
}

export async function validateGameSession(gameId: string, userAnswer: any, sessionData: any): Promise<{ isCorrect: boolean; points: number; nextChallenge?: any }> {
  
  let isCorrect = false;
  let points = 0;
  let nextChallenge = null;

  if (sessionData && sessionData.expectedAnswer !== undefined) {
    isCorrect = userAnswer === sessionData.expectedAnswer;
    points = isCorrect ? 1 : 0;
  }
  return { isCorrect, points, nextChallenge };
}

const activeProblems = new Map<string, MathProblem & { expiresAt: Date }>();

setInterval(() => {
  const now = new Date();
  for (const [id, problem] of activeProblems.entries()) {
    if (problem.expiresAt < now) {
      activeProblems.delete(id);
    }
  }
}, 60 * 1000);

export async function storeMathProblem(problem: MathProblem, gameType: string): Promise<MathProblemChallenge> {
  
  const problemId = uuidv4();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  
  
  activeProblems.set(problemId, {
    ...problem,
    expiresAt
  });
  
  
  try {
    
    prisma.gameProblem.create({
      data: {
        id: problemId,
        nr1: problem.nr1,
        nr2: problem.nr2,
        operation: problem.operation,
        answer: problem.answer,
        gameType,
        expiresAt
      }
    }).catch(err => {
      console.error('Failed to store problem in database:', err);
    });
  } catch (error) {
    console.error('Error storing problem in database:', error);
  }
  
  const clientSafeProblem = {
    problemId,
    nr1: problem.nr1,
    nr2: problem.nr2,
    operation: problem.operation,
  };
  
  return clientSafeProblem;
}

export async function validateAnswer(problemId: string, userAnswer: number): Promise<{ 
  isCorrect: boolean; 
  correctAnswer?: number;
}> {
  const memoryProblem = activeProblems.get(problemId);
  
  if (memoryProblem) {
    const isCorrect = userAnswer === memoryProblem.answer;
    
    activeProblems.delete(problemId);
    
    try {
      await prisma.gameProblem.delete({
        where: { id: problemId }
      }).catch(() => {
      });
    } catch (error) {
    }
    
    return {
      isCorrect,
      
      correctAnswer: isCorrect ? undefined : memoryProblem.answer
    };
  }
  
  try {
    const dbProblem = await prisma.gameProblem.findUnique({
      where: { id: problemId }
    });
    
    if (dbProblem) {
      const isCorrect = userAnswer === dbProblem.answer;
      
      await prisma.gameProblem.delete({
        where: { id: problemId }
      });
      
      return {
        isCorrect,
        correctAnswer: isCorrect ? undefined : dbProblem.answer
      };
    }
  } catch (error) {
    console.error('Error validating answer from database:', error);
  }
  
  
  return { 
    isCorrect: false,
    correctAnswer: undefined
  };
}
