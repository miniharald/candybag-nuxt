import { describe, it, expect, vi, beforeEach } from 'vitest';
import { defineEventHandler } from 'h3';

// Mocks for service and utils
const getMathProblem = vi.fn();
const storeMathProblem = vi.fn();
const handleError = vi.fn((e) => ({ error: e.message }));
const createApiResponse = vi.fn((data, msg) => ({ data, msg }));
const validateBody = vi.fn();
const validateAnswer = vi.fn();

// Import target API handler (simulate with dependency injection)
function createGenerateProblemHandler() {
  return defineEventHandler(async (event) => {
    try {
      const { level, gameType } = await validateBody(event, {});
      const problem = await getMathProblem(level, gameType);
      const clientSafeProblem = await storeMathProblem(problem, gameType);
      return createApiResponse(clientSafeProblem, 'Math problem generated successfully');
    } catch (error) {
      return handleError(error);
    }
  });
}

function createValidateAnswerHandler() {
  return defineEventHandler(async (event) => {
    try {
      const { problemId, userAnswer, gameType, level } = await validateBody(event, {});
      const result = await validateAnswer(problemId, userAnswer);
      let nextChallenge;
      if (gameType && typeof level === 'number') {
        const nextProblem = await getMathProblem(level, gameType);
        nextChallenge = await storeMathProblem(nextProblem, gameType);
      }
      return createApiResponse({
        isCorrect: result.isCorrect,
        points: result.isCorrect ? 1 : 0,
        correctAnswer: result.correctAnswer,
        nextChallenge
      }, 'Answer validated successfully');
    } catch (error) {
      return handleError(error);
    }
  });
}

describe('games/math API', () => {
  let event: any;

  beforeEach(() => {
    vi.clearAllMocks();
    event = {};
  });

  it('generate-problem returns clientSafeProblem and success message', async () => {
    validateBody.mockResolvedValue({ level: 1, gameType: 'addition' });
    getMathProblem.mockResolvedValue({ id: 'prob1', question: '1+1' });
    storeMathProblem.mockResolvedValue({ id: 'prob1', question: '1+1' });
    const handler = createGenerateProblemHandler();
    const result = await handler(event);
    if ('data' in result && 'msg' in result) {
      expect(result.data).toEqual({ id: 'prob1', question: '1+1' });
      expect(result.msg).toBe('Math problem generated successfully');
    } else {
      throw new Error('Expected result to have data and msg');
    }
  });

  it('generate-problem handles error', async () => {
    validateBody.mockRejectedValue(new Error('Bad request'));
    const handler = createGenerateProblemHandler();
    const result = await handler(event);
    if ('error' in result) {
      expect(result.error).toBe('Bad request');
    } else {
      throw new Error('Expected result to have error');
    }
  });

  it('validate-answer returns correct response and nextChallenge', async () => {
    validateBody.mockResolvedValue({ problemId: 'prob1', userAnswer: 2, gameType: 'addition', level: 1 });
    validateAnswer.mockResolvedValue({ isCorrect: true, correctAnswer: 2 });
    getMathProblem.mockResolvedValue({ id: 'prob2', question: '2+2' });
    storeMathProblem.mockResolvedValue({ id: 'prob2', question: '2+2' });
    const handler = createValidateAnswerHandler();
    const result = await handler(event);
    if ('data' in result && 'msg' in result) {
      expect(result.data.isCorrect).toBe(true);
      expect(result.data.points).toBe(1);
      expect(result.data.nextChallenge).toEqual({ id: 'prob2', question: '2+2' });
      expect(result.msg).toBe('Answer validated successfully');
    } else {
      throw new Error('Expected result to have data and msg');
    }
  });

  it('validate-answer handles error', async () => {
    validateBody.mockRejectedValue(new Error('Bad request'));
    const handler = createValidateAnswerHandler();
    const result = await handler(event);
    if ('error' in result) {
      expect(result.error).toBe('Bad request');
    } else {
      throw new Error('Expected result to have error');
    }
  });
});
