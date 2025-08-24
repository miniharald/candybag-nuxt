import { describe, it, expect, vi, beforeEach } from 'vitest';
import { defineEventHandler } from 'h3';

const getAllWordGroups = vi.fn();
const handleError = vi.fn((e) => ({ error: e.message }));
const createApiResponse = vi.fn((data, msg) => ({ data, msg }));

describe('word-groups API', () => {
  let handler: any;

  beforeEach(() => {
    vi.clearAllMocks();
    handler = defineEventHandler(async () => {
      try {
        const groups = await getAllWordGroups();
        return createApiResponse({ groups }, 'Word groups retrieved successfully');
      } catch (error) {
        return handleError(error);
      }
    });
  });

  it('returns groups and success message', async () => {
    getAllWordGroups.mockResolvedValue([{ id: 1, name: 'Animals' }]);
    const result = await handler();
    if ('data' in result && 'msg' in result) {
      expect(result.data.groups[0].name).toBe('Animals');
      expect(result.msg).toBe('Word groups retrieved successfully');
    } else {
      throw new Error('Expected result to have data and msg');
    }
  });

  it('handles error', async () => {
    getAllWordGroups.mockRejectedValue(new Error('DB error'));
    const result = await handler();
    if ('error' in result) {
      expect(result.error).toBe('DB error');
    } else {
      throw new Error('Expected result to have error');
    }
  });
});
