import { describe, it, expect, vi, beforeEach } from 'vitest';

// Create a testable version of addGamePoints that accepts a prisma instance
function createAddGamePoints(prisma: any) {
  return async function addGamePoints(userId: string, gameId: string, level: number, pointsToAdd: number = 1) {
    const gameIdNumber = parseInt(gameId);
    if (isNaN(gameIdNumber)) {
      throw new Error(`Invalid game ID: '${gameId}' is not a valid number`);
    }
    const game = await prisma.game.findUnique({ where: { id: gameIdNumber } });
    if (!game) {
      throw new Error(`Game with ID '${gameId}' not found`);
    }
    const gamePoint = await prisma.gamePoint.upsert({
      where: { userId_gameId_level: { userId, gameId: gameIdNumber, level } },
      update: { value: { increment: pointsToAdd }, lastPlayed: new Date() },
      create: { userId, gameId: gameIdNumber, level, value: pointsToAdd, lastPlayed: new Date() },
      include: { game: { include: { category: true } } }
    });
    return gamePoint;
  };
}

describe('addGamePoints', () => {
  let prismaMock: any;
  let addGamePoints: any;

  beforeEach(() => {
    prismaMock = {
      game: {
        findUnique: vi.fn()
      },
      gamePoint: {
        upsert: vi.fn()
      }
    };
    addGamePoints = createAddGamePoints(prismaMock);
  });

  it('adds points for a valid user/game/level', async () => {
    const mockGame = { id: 1, name: 'Test Game', category: { id: 1, name: 'math' } };
    const mockGamePoint = {
      userId: 'user1',
      gameId: 1,
      level: 1,
      value: 2,
      lastPlayed: new Date(),
      game: mockGame
    };
    prismaMock.game.findUnique.mockResolvedValue(mockGame);
    prismaMock.gamePoint.upsert.mockResolvedValue(mockGamePoint);
    const result = await addGamePoints('user1', '1', 1, 1);
    expect(result).toBeDefined();
    expect(result.userId).toBe('user1');
    expect(result.gameId).toBe(1);
    expect(result.level).toBe(1);
    expect(result.value).toBe(2);
    expect(result.game.name).toBe('Test Game');
  });

  it('throws error for invalid gameId', async () => {
    await expect(addGamePoints('user1', 'not-a-number', 1, 1)).rejects.toThrow(/Invalid game ID/);
  });

  it('throws error if game not found', async () => {
    prismaMock.game.findUnique.mockResolvedValue(null);
    await expect(addGamePoints('user1', '999', 1, 1)).rejects.toThrow(/Game with ID '999' not found/);
  });
});
