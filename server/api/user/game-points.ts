import { getUserGamePoints, addGamePoints } from '@/server/services/gamePointsService';
import { getUserByFirebaseUid } from '@/server/services/userService';
import { requireAuth } from '@/server/utils/auth';
import { handleError, createApiResponse } from '@/server/utils/errors';
import { validateBody } from '@/server/utils/validation-helpers';
import { gamePointsPostSchema } from '@/server/utils/validation';

/**
 * API endpoint to get or add game points for the authenticated user.
 * @param event H3Event
 * @returns ApiResponse<any>
 */

export default defineEventHandler(async (event) => {
  try {
    const method = getMethod(event);
    
    const authenticatedUser = await requireAuth(event);

    const user = await getUserByFirebaseUid(authenticatedUser.uid);
    if (!user) {
      throw new Error('User not found in database');
    }
    
    if (method === 'GET') {
      const gamePoints = await getUserGamePoints(user.id);
      return createApiResponse(gamePoints, 'Game points retrieved successfully');
    }
    
    if (method === 'POST') {
      const { gameId, points = 1, level = 1 } = await validateBody(event, gamePointsPostSchema);
      const gamePoint = await addGamePoints(user.id, gameId, level, points);
      return createApiResponse(gamePoint, 'Game points added successfully');
    }
    
    throw createError({
      statusCode: 405,
      statusMessage: 'Method not allowed'
    });
  } catch (error) {
    return handleError(error);
  }
});
