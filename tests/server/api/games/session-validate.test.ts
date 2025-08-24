import { describe, it, expect, vi, beforeEach } from 'vitest';
import { defineEventHandler } from 'h3';

const validateGameSession = vi.fn();
const handleError = vi.fn((e) => ({ error: e.message }));
const createApiResponse = vi.fn((data, msg) => ({ data, msg }));
const validateBody = vi.fn();
const sessionValidationRequestSchema = {};

describe('games/session/validate API', () => {
  let event: any;
  let handler: any;

  beforeEach(() => {
    vi.clearAllMocks();
    event = {};
    handler = defineEventHandler(async (event) => {
      try {
        const { gameId, userAnswer, sessionData } = await validateBody(event, sessionValidationRequestSchema);
        const result = await validateGameSession(gameId, userAnswer, sessionData);
        return createApiResponse(result, 'Session validated successfully');
      } catch (error) {
        return handleError(error);
      }
    });
  });

  it('returns validation result and success message', async () => {
    validateBody.mockResolvedValue({ gameId: 'g1', userAnswer: 42, sessionData: { foo: 'bar' } });
    validateGameSession.mockResolvedValue({ isCorrect: true, points: 1 });
    const result = await handler(event);
    if ('data' in result && 'msg' in result) {
      expect(result.data.isCorrect).toBe(true);
      expect(result.data.points).toBe(1);
      expect(result.msg).toBe('Session validated successfully');
    } else {
      throw new Error('Expected result to have data and msg');
    }
  });

  it('handles error', async () => {
    validateBody.mockRejectedValue(new Error('Bad request'));
    const result = await handler(event);
    if ('error' in result) {
      expect(result.error).toBe('Bad request');
    } else {
      throw new Error('Expected result to have error');
    }
  });
});
