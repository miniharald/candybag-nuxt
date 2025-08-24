// Session validation request schema
export const sessionValidationRequestSchema = z.object({
  gameId: z.string().min(1, 'Game ID is required'),
  userAnswer: z.any(),
  sessionData: z.any().optional(),
});
// Game points POST body schema
export const gamePointsPostSchema = z.object({
  gameId: z.string().min(1, 'Game ID is required'),
  points: z.number().int().optional(),
  level: z.number().int().optional(),
});
import { z } from 'zod';

// User-related schemas
export const createUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  username: z.string().min(1, 'Username is required').max(50, 'Username too long'),
  avatar: z.number().int().min(0, 'Avatar must be a non-negative number'),
});

export const updateUserPointsSchema = z.object({
  userId: z.string().min(1, 'User ID must be a non-empty string'),
  type: z.enum(['spelling', 'math'], {
    message: 'Type must be either "spelling" or "math"',
  }),
  level: z.number().int().min(1, 'Level must be at least 1').max(3, 'Level cannot exceed 3'),
  amount: z.number().int('Amount must be an integer'),
});

export const getUserByEmailSchema = z.object({
  email: z.string().email('Invalid email format'),
});

// Word-related schemas
export const getWordsSchema = z.object({
  level: z.string().transform((val) => {
    const num = Number(val);
    if (isNaN(num) || num < 1 || num > 10) {
      throw new Error('Level must be a number between 1 and 10');
    }
    return num;
  }),
});

// Math problem request schema
export const mathProblemRequestSchema = z.object({
  level: z.number().int().min(1, 'Level must be at least 1'),
  gameType: z.string().min(1, 'Game type is required'),
});

// Math answer validation schema
export const mathAnswerRequestSchema = z.object({
  problemId: z.string().min(1, 'Problem ID is required'),
  userAnswer: z.number(),
  gameType: z.string().optional(),
  level: z.number().optional(),
});

// Games query schema
export const gamesQuerySchema = z.object({
  category: z.string().optional(),
});

// API Response schemas
export const apiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  message: z.string().optional(),
  error: z.string().optional(),
  statusCode: z.number().optional(),
});

// Type exports for use in components
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserPointsInput = z.infer<typeof updateUserPointsSchema>;
export type GetUserByEmailInput = z.infer<typeof getUserByEmailSchema>;
export type GetWordsInput = z.infer<typeof getWordsSchema>;
export type ApiResponse<T = any> = {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  statusCode?: number;
};
