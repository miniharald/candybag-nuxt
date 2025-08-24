import { 
  getUserGamePoints, 
  getCategorySummaries, 
  getTotalUserPoints 
} from '@/server/services/gamePointsService';
import { getUserByFirebaseUid } from '@/server/services/userService';
import { requireAuth } from '@/server/utils/auth';
import { handleError, createApiResponse } from '@/server/utils/errors';

/**
 * API endpoint to get the authenticated user's game statistics.
 * @param event H3Event
 * @returns ApiResponse<any>
 */

export default defineEventHandler(async (event) => {
  try {
    // Verify Firebase authentication
    const authenticatedUser = await requireAuth(event);
    
    const user = await getUserByFirebaseUid(authenticatedUser.uid);
    if (!user) {
      throw new Error('User not found in database');
    }

    const [gamePoints, categorySummaries, totalPoints] = await Promise.all([
      getUserGamePoints(user.id),
      getCategorySummaries(user.id),
      getTotalUserPoints(user.id)
    ]);
    
    return createApiResponse({
      gamePoints,
      categories: categorySummaries,
      totalPoints
    }, 'User game statistics retrieved successfully');
  } catch (error) {
    return handleError(error);
  }
});
