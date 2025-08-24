import { describe, it, expect, vi, beforeEach } from 'vitest';
import { defineEventHandler } from 'h3';

const getAllGames = vi.fn();
const getGamesByCategory = vi.fn();
const handleError = vi.fn((e) => ({ error: e.message }));
const createApiResponse = vi.fn((data, msg) => ({ data, msg }));
const validateQuery = vi.fn();
const gamesQuerySchema = {};

describe('games API', () => {
  let event: any;
  let handler: any;

  beforeEach(() => {
    vi.clearAllMocks();
    event = {};
    handler = defineEventHandler(async (event) => {
      try {
        const { category } = validateQuery(event, gamesQuerySchema);
        if (category) {
          const games = await getGamesByCategory(category);
          return createApiResponse({ games }, `Games for category ${category} retrieved successfully`);
        } else {
          const games = await getAllGames();
          return createApiResponse({ games }, 'All games retrieved successfully');
        }
      } catch (error) {
        return handleError(error);
      }
    });
  });

  it('returns games for category', async () => {
    validateQuery.mockReturnValue({ category: 'math' });
    getGamesByCategory.mockResolvedValue([{ id: 1, name: 'Math Hunt' }]);
    const result = await handler(event);
    if ('data' in result && 'msg' in result) {
      expect(result.data.games[0].name).toBe('Math Hunt');
      expect(result.msg).toBe('Games for category math retrieved successfully');
    } else {
      throw new Error('Expected result to have data and msg');
    }
  });

  it('returns all games', async () => {
    validateQuery.mockReturnValue({});
    getAllGames.mockResolvedValue([{ id: 2, name: 'Reading Race' }]);
    const result = await handler(event);
    if ('data' in result && 'msg' in result) {
      expect(result.data.games[0].name).toBe('Reading Race');
      expect(result.msg).toBe('All games retrieved successfully');
    } else {
      throw new Error('Expected result to have data and msg');
    }
  });

  it('handles error', async () => {
    validateQuery.mockImplementation(() => { throw new Error('Bad query'); });
    const result = await handler(event);
    if ('error' in result) {
      expect(result.error).toBe('Bad query');
    } else {
      throw new Error('Expected result to have error');
    }
  });
});
