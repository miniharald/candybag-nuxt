import { defineEventHandler } from 'h3';
import { validateAnswer, getMathProblem, storeMathProblem } from '@/server/services/gameService';
import { handleError, createApiResponse } from '@/server/utils/errors';
import { validateBody } from '@/server/utils/validation-helpers';
import { mathAnswerRequestSchema } from '@/server/utils/validation';

/**
 * API endpoint to validate a user's answer to a math problem.
 * @param event H3Event
 * @returns ApiResponse<{ isCorrect: boolean, points: number, correctAnswer: any, nextChallenge?: any }>
 */
export default defineEventHandler(async (event) => {
  try {
    const { problemId, userAnswer, gameType, level } = await validateBody(event, mathAnswerRequestSchema);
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
