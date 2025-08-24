import { defineEventHandler } from 'h3';
import { prisma } from '@/server/utils/prismaClient';
import { handleError, createApiResponse } from '@/server/utils/errors';

/**
 * API endpoint to get all active game categories.
 * @param event H3Event
 * @returns ApiResponse<any[]>
 */

export default defineEventHandler(async (event) => {
  try {
    const categories = await prisma.gameCategory.findMany({
      where: {
        isActive: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    return createApiResponse(categories, 'Game categories retrieved successfully');
  } catch (error) {
    return handleError(error);
  }
});
