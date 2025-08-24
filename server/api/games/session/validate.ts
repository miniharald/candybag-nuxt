import { defineEventHandler } from 'h3';
import { validateGameSession } from '@/server/services/gameService';
import { handleError, createApiResponse } from '@/server/utils/errors';
import { validateBody } from '@/server/utils/validation-helpers';
import { sessionValidationRequestSchema } from '@/server/utils/validation';

/**
 * API endpoint to validate a game session.
 * @param event H3Event
 * @returns ApiResponse<any>
 */

export default defineEventHandler(async (event) => {
  try {
    const { gameId, userAnswer, sessionData } = await validateBody(event, sessionValidationRequestSchema);

    const result = await validateGameSession(gameId, userAnswer, sessionData);
    return createApiResponse(result, 'Session validated successfully');
  } catch (error) {
    return handleError(error);
  }
});
