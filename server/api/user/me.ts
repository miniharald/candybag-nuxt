import { defineEventHandler } from 'h3';
import { getUserByFirebaseUid } from '@/server/services/userService';
import { handleError, createApiResponse } from '@/server/utils/errors';
import { requireAuth } from '@/server/utils/auth';
import { NotFoundError } from '@/server/utils/errors';
import { getTotalUserPoints } from '@/server/services/gamePointsService';

/**
 * API endpoint to get the authenticated user's profile and total points.
 * @param event H3Event
 * @returns ApiResponse<any>
 */

export default defineEventHandler(async (event) => {
  try {
    // Verify Firebase authentication and get the authenticated user
    const authenticatedUser = await requireAuth(event);
    
    const user = await getUserByFirebaseUid(authenticatedUser.uid);
    
    if (!user) {
      throw new NotFoundError('User not found in database');
    }
    
    const totalPoints = await getTotalUserPoints(user.id);
    
    const userWithTotalPoints = {
      ...user,
      totalPoints
    };
    
    return createApiResponse(userWithTotalPoints, 'User retrieved successfully');
  } catch (error) {
    return handleError(error);
  }
});
