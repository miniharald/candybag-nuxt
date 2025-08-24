import { defineEventHandler } from 'h3';
import { getUserByFirebaseUid } from '@/server/services/userService';
import { handleError, createApiResponse } from '@/server/utils/errors';
import { validateBody } from '@/server/utils/validation-helpers';
import { requireAuth } from '@/server/utils/auth';
import { prisma } from '@/server/utils/prismaClient';
import { z } from 'zod';

const updateGameSettingSchema = z.object({
  categoryName: z.string().min(1, 'Category name is required'),
  level: z.number().int().min(1, 'Level must be at least 1').max(3, 'Level cannot exceed 3'),
});

/**
 * API endpoint to update or create a user's game setting for a category.
 * @param event H3Event
 * @returns ApiResponse<any>
 */
export default defineEventHandler(async (event) => {
  try {
    const authenticatedUser = await requireAuth(event);

    const user = await getUserByFirebaseUid(authenticatedUser.uid);
    if (!user) {
      throw new Error('User not found in database');
    }

    const body = await validateBody(event, updateGameSettingSchema);

    const category = await prisma.gameCategory.findUnique({
      where: { name: body.categoryName }
    });

    if (!category) {
      throw new Error(`Game category '${body.categoryName}' not found`);
    }

    const updatedSetting = await prisma.userGameSetting.upsert({
      where: {
        userId_categoryId: {
          userId: user.id,
          categoryId: category.id
        }
      },
      update: {
        level: body.level
      },
      create: {
        userId: user.id,
        categoryId: category.id,
        level: body.level
      },
      include: {
        category: true
      }
    });

    return createApiResponse(updatedSetting, 'Game setting updated successfully');
  } catch (error) {
    return handleError(error);
  }
});
