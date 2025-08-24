import { defineEventHandler } from 'h3';
import { getMathProblem, storeMathProblem } from '@/server/services/gameService';
import { handleError, createApiResponse } from '@/server/utils/errors';
import { validateBody } from '@/server/utils/validation-helpers';
import { mathProblemRequestSchema } from '@/server/utils/validation';

/**
 * API endpoint to generate a math problem for a given level and game type.
 * @param event H3Event
 * @returns ApiResponse<{ problem: any }>
 */
export default defineEventHandler(async (event) => {
  try {
  const { level, gameType } = await validateBody(event, mathProblemRequestSchema);

  const problem = await getMathProblem(level, gameType);

  const clientSafeProblem = await storeMathProblem(problem, gameType);

    return createApiResponse(clientSafeProblem, 'Math problem generated successfully');
  } catch (error) {
    return handleError(error);
  }
});
