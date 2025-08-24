import { defineEventHandler } from 'h3';
import { getAllGames, getGamesByCategory } from '@/server/services/gameService';
import { handleError, createApiResponse } from '@/server/utils/errors';
import { validateQuery } from '@/server/utils/validation-helpers';
import { gamesQuerySchema } from '@/server/utils/validation';

/**
 * API endpoint to get all games or games by category.
 * @param event H3Event
 * @returns ApiResponse<{ games: any[] }>
 */
export default defineEventHandler(async (event) => {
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
