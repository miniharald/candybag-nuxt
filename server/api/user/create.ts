import { defineEventHandler } from 'h3';
import { createUser } from '@/server/services/userService';
import { handleError, createApiResponse } from '@/server/utils/errors';
import { validateBody } from '@/server/utils/validation-helpers';
import { createUserSchema } from '@/server/utils/validation';
import { requireAuth } from '@/server/utils/auth';

/**
 * API endpoint to create a new user.
 * @param event H3Event
 * @returns ApiResponse<any>
 */

export default defineEventHandler(async (event) => {
  try {
    const authenticatedUser = await requireAuth(event);
    
    const body = await validateBody(event, createUserSchema);
    
    const user = await createUser({
      ...body,
      firebaseUid: authenticatedUser.uid
    });
    
    return createApiResponse(user, 'User created successfully');
  } catch (error) {
    return handleError(error);
  }
});
