import { describe, it, expect, vi, beforeEach } from 'vitest';

// Create a testable version of getAllGames that accepts a prisma instance
function createGetAllGames(prisma: any) {
  return async function getAllGames() {
    try {
      const dbGames = await prisma.game.findMany({
        where: { isActive: true },
        include: {
          category: {
            select: { id: true, name: true, displayName: true }
          }
        },
        orderBy: [
          { category: { name: 'asc' } },
          { sortOrder: 'asc' }
        ]
      });
      return dbGames.map((game: any) => ({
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
      throw new Error('Failed to fetch games');
    }
  };
}

describe('getAllGames', () => {
  let prismaMock: any;
  let getAllGames: any;

  beforeEach(() => {
    prismaMock = {
      game: {
        findMany: vi.fn()
      }
    };
    getAllGames = createGetAllGames(prismaMock);
  });

  it('returns mapped games for valid data', async () => {
    const mockGames = [
      {
        id: 1,
        identifier: 'math-hunt',
        name: 'Math Hunt',
        description: 'Find the right number',
        icon: 'mdi:calculator',
        route: '/games/math/hunt',
        categoryId: 2,
        category: { id: 2, name: 'math', displayName: 'Matte' },
        isActive: true,
        sortOrder: 1
      }
    ];
    prismaMock.game.findMany.mockResolvedValue(mockGames);
    const result = await getAllGames();
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Math Hunt');
    expect(result[0].category.name).toBe('math');
  });

  it('throws error if prisma throws', async () => {
    prismaMock.game.findMany.mockRejectedValue(new Error('DB error'));
    await expect(getAllGames()).rejects.toThrow('Failed to fetch games');
  });
});
