import { defineEventHandler } from 'h3';
import { getAllWordGroups } from '@/server/services/wordService';
import { handleError, createApiResponse } from '@/server/utils/errors';

/**
 * API endpoint to get all word groups.
 * @returns ApiResponse<{ groups: any[] }>
 */

export default defineEventHandler(async () => {
  try {
    const groups = await getAllWordGroups();
    return createApiResponse({ groups }, 'Word groups retrieved successfully');
  } catch (error) {
    return handleError(error);
  }
});
