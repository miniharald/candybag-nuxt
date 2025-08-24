import type { Word, WordGroup } from './games';
import type { User } from './user';

export type ApiResponse<T = any> = {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  statusCode?: number;
};

export type WordGroupsResponse = {
  groups: WordGroup[];
};

export type UserApiResponse = ApiResponse<User>;
export type WordsApiResponse = ApiResponse<{ words: Word[] }>;
export type WordGroupsApiResponse = ApiResponse<{ groups: WordGroup[] }>;
export type UpdatePointsApiResponse = ApiResponse<{ success: boolean; newPoints: number }>;

export type MathProblem = {
  nr1: number;
  nr2: number;
  operation: string;
  answer: number;
};

export type MathProblemChallenge = {
  problemId: string;
  nr1: number;
  nr2: number;
  operation: string;
};

export type MathProblemResponse = ApiResponse<MathProblemChallenge>;

export type GameSessionValidation = {
  isCorrect: boolean;
  points: number;
  correctAnswer?: number;
  nextChallenge?: MathProblemChallenge;
};

export type GameSessionValidationResponse = ApiResponse<GameSessionValidation>;
