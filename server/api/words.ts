import { defineEventHandler } from 'h3';
import { getWordsUpToLevel } from '@/server/services/wordService';
import { handleError, createApiResponse } from '@/server/utils/errors';
import { validateQuery } from '@/server/utils/validation-helpers';
import { getWordsSchema } from '@/server/utils/validation';

/**
 * API endpoint to get words up to a specified level.
 * @param event H3Event
 * @returns ApiResponse<{ words: any[] }>
 */

export default defineEventHandler(async (event) => {
  try {
    const query = validateQuery(event, getWordsSchema);
    const words = await getWordsUpToLevel(query.level);
    return createApiResponse({ words }, 'Words retrieved successfully');
  } catch (error) {
    return handleError(error);
  }
});
