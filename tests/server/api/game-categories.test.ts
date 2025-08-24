import { describe, it, expect, vi, beforeEach } from 'vitest';
import { defineEventHandler } from 'h3';

const prisma = { gameCategory: { findMany: vi.fn() } };
const handleError = vi.fn((e) => ({ error: e.message }));
const createApiResponse = vi.fn((data, msg) => ({ data, msg }));

describe('game-categories API', () => {
  let event: any;
  let handler: any;

  beforeEach(() => {
    vi.clearAllMocks();
    event = {};
    handler = defineEventHandler(async () => {
      try {
        const categories = await prisma.gameCategory.findMany({
          where: { isActive: true },
          orderBy: { createdAt: 'asc' }
        });
        return createApiResponse(categories, 'Game categories retrieved successfully');
      } catch (error) {
        return handleError(error);
      }
    });
  });

  it('returns categories and success message', async () => {
    prisma.gameCategory.findMany.mockResolvedValue([{ id: 1, name: 'Math', isActive: true }]);
    const result = await handler(event);
    if ('data' in result && 'msg' in result) {
      expect(result.data[0].name).toBe('Math');
      expect(result.msg).toBe('Game categories retrieved successfully');
    } else {
      throw new Error('Expected result to have data and msg');
    }
  });

  it('handles error', async () => {
    prisma.gameCategory.findMany.mockRejectedValue(new Error('DB error'));
    const result = await handler(event);
    if ('error' in result) {
      expect(result.error).toBe('DB error');
    } else {
      throw new Error('Expected result to have error');
    }
  });
});
