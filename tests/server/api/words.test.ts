import { describe, it, expect, vi, beforeEach } from 'vitest';
import { defineEventHandler } from 'h3';

const getWordsUpToLevel = vi.fn();
const handleError = vi.fn((e) => ({ error: e.message }));
const createApiResponse = vi.fn((data, msg) => ({ data, msg }));
const validateQuery = vi.fn();
const getWordsSchema = {};

describe('words API', () => {
  let event: any;
  let handler: any;

  beforeEach(() => {
    vi.clearAllMocks();
    event = {};
    handler = defineEventHandler(async (event) => {
      try {
        const query = validateQuery(event, getWordsSchema);
        const words = await getWordsUpToLevel(query.level);
        return createApiResponse({ words }, 'Words retrieved successfully');
      } catch (error) {
        return handleError(error);
      }
    });
  });

  it('returns words and success message', async () => {
    validateQuery.mockReturnValue({ level: 1 });
    getWordsUpToLevel.mockResolvedValue([{ word: 'cat', level: 1 }]);
    const result = await handler(event);
    if ('data' in result && 'msg' in result) {
      expect(result.data.words[0].word).toBe('cat');
      expect(result.msg).toBe('Words retrieved successfully');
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
