import { describe, it, expect, vi, beforeEach } from 'vitest';

// Dependency injection for prisma
function createUserService(prisma: any) {
  async function getUserByEmail(email: string) {
    const dbUser = await prisma.user.findUnique({
      where: { email },
      include: {
        points: { include: { category: true } },
        gameSettings: { include: { category: true } }
      }
    });
    if (!dbUser) return null;
    if (!dbUser.points || !Array.isArray(dbUser.points)) throw new Error('Invalid user data structure: points not found');
    const pointsByCategory: any = {};
    for (const p of dbUser.points) {
      const categoryName = p.category.name;
      if (!pointsByCategory[categoryName]) pointsByCategory[categoryName] = { level1: 0, level2: 0, level3: 0 };
      if (p.level >= 1 && p.level <= 3) pointsByCategory[categoryName][`level${p.level}`] = p.value;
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

  async function createUser({ email, username, avatar, firebaseUid }: { email: string; username: string; avatar: number; firebaseUid: string }) {
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { id: firebaseUid }] }
    });
    if (existingUser) throw new Error('User with email or Firebase UID already exists');
    const categories = await prisma.gameCategory.findMany({ where: { isActive: true } });
    if (categories.length === 0) throw new Error('No active game categories found');
    const user = await prisma.user.create({
      data: {
        id: firebaseUid,
        email,
        username,
        avatar,
        gameSettings: { create: categories.map((category: any) => ({ categoryId: category.id, level: 1 })) },
        points: { create: categories.flatMap((category: any) => [
          { categoryId: category.id, level: 1, value: 0 },
          { categoryId: category.id, level: 2, value: 0 },
          { categoryId: category.id, level: 3, value: 0 }
        ]) }
      },
      include: {
        points: { include: { category: true } },
        gameSettings: { include: { category: true } }
      }
    });
    if (!user.points || !user.gameSettings) throw new Error('Failed to create user with required relations');
    const pointsByCategory: any = {};
    for (const p of user.points) {
      const categoryName = p.category.name;
      if (!pointsByCategory[categoryName]) pointsByCategory[categoryName] = { level1: 0, level2: 0, level3: 0 };
      if (p.level >= 1 && p.level <= 3) pointsByCategory[categoryName][`level${p.level}`] = p.value;
    }
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      points: pointsByCategory,
      gameSettings: user.gameSettings
    };
  }

  return { getUserByEmail, createUser };
}

describe('userService', () => {
  let prismaMock: any;
  let service: any;

  beforeEach(() => {
    prismaMock = {
      user: {
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        create: vi.fn()
      },
      gameCategory: {
        findMany: vi.fn()
      }
    };
    service = createUserService(prismaMock);
  });

  it('getUserByEmail returns mapped user for valid data', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'abc', username: 'test', email: 'test@example.com', avatar: 1,
      points: [
        { level: 1, value: 10, category: { name: 'math' } },
        { level: 2, value: 20, category: { name: 'math' } }
      ],
      gameSettings: [{ category: { name: 'math' }, level: 1 }]
    });
    const result = await service.getUserByEmail('test@example.com');
    expect(result).toBeTruthy();
    expect(result.username).toBe('test');
    expect(result.points.math.level1).toBe(10);
    expect(result.points.math.level2).toBe(20);
  });

  it('getUserByEmail returns null if user not found', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    const result = await service.getUserByEmail('notfound@example.com');
    expect(result).toBeNull();
  });

  it('getUserByEmail throws error if points missing', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ points: undefined });
    await expect(service.getUserByEmail('bad@example.com')).rejects.toThrow('Invalid user data structure: points not found');
  });

  it('createUser throws error if user exists', async () => {
    prismaMock.user.findFirst.mockResolvedValue({ id: 'abc' });
    await expect(service.createUser({ email: 'test@example.com', username: 'test', avatar: 1, firebaseUid: 'abc' })).rejects.toThrow('User with email or Firebase UID already exists');
  });

  it('createUser throws error if no categories', async () => {
    prismaMock.user.findFirst.mockResolvedValue(null);
    prismaMock.gameCategory.findMany.mockResolvedValue([]);
    await expect(service.createUser({ email: 'test@example.com', username: 'test', avatar: 1, firebaseUid: 'abc' })).rejects.toThrow('No active game categories found');
  });

  it('createUser returns mapped user for valid data', async () => {
    prismaMock.user.findFirst.mockResolvedValue(null);
    prismaMock.gameCategory.findMany.mockResolvedValue([{ id: 1, name: 'math', isActive: true }]);
    prismaMock.user.create.mockResolvedValue({
      id: 'abc', username: 'test', email: 'test@example.com', avatar: 1,
      points: [
        { level: 1, value: 0, category: { name: 'math' } },
        { level: 2, value: 0, category: { name: 'math' } },
        { level: 3, value: 0, category: { name: 'math' } }
      ],
      gameSettings: [{ category: { name: 'math' }, level: 1 }]
    });
    const result = await service.createUser({ email: 'test@example.com', username: 'test', avatar: 1, firebaseUid: 'abc' });
    expect(result).toBeTruthy();
    expect(result.username).toBe('test');
    expect(result.points.math.level1).toBe(0);
    expect(result.gameSettings[0].category.name).toBe('math');
  });
});
