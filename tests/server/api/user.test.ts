import { describe, it, expect, vi, beforeEach } from 'vitest';
import { defineEventHandler } from 'h3';

// Mocks for service and utils
const createUser = vi.fn();
const getUserByFirebaseUid = vi.fn();
const handleError = vi.fn((e) => ({ error: e.message }));
const createApiResponse = vi.fn((data, msg) => ({ data, msg }));
const validateBody = vi.fn();
const requireAuth = vi.fn();
const getTotalUserPoints = vi.fn();

function createCreateUserHandler() {
  return defineEventHandler(async (event) => {
    try {
      const authenticatedUser = await requireAuth(event);
      const body = await validateBody(event, {});
      const user = await createUser({ ...body, firebaseUid: authenticatedUser.uid });
      return createApiResponse(user, 'User created successfully');
    } catch (error) {
      return handleError(error);
    }
  });
}

function createMeHandler() {
  return defineEventHandler(async (event) => {
    try {
      const authenticatedUser = await requireAuth(event);
      const user = await getUserByFirebaseUid(authenticatedUser.uid);
      if (!user) throw new Error('User not found in database');
      const totalPoints = await getTotalUserPoints(user.id);
      const userWithTotalPoints = { ...user, totalPoints };
      return createApiResponse(userWithTotalPoints, 'User retrieved successfully');
    } catch (error) {
      return handleError(error);
    }
  });
}

describe('user API', () => {
  let event: any;

  beforeEach(() => {
    vi.clearAllMocks();
    event = {};
  });

  it('create returns user and success message', async () => {
    requireAuth.mockResolvedValue({ uid: 'abc' });
    validateBody.mockResolvedValue({ email: 'test@example.com', username: 'test', avatar: 1 });
    createUser.mockResolvedValue({ id: 'abc', username: 'test', email: 'test@example.com', avatar: 1 });
    const handler = createCreateUserHandler();
    const result = await handler(event);
    if ('data' in result && 'msg' in result) {
      expect(result.data.username).toBe('test');
      expect(result.msg).toBe('User created successfully');
    } else {
      throw new Error('Expected result to have data and msg');
    }
  });

  it('create handles error', async () => {
    requireAuth.mockRejectedValue(new Error('Unauthorized'));
    const handler = createCreateUserHandler();
    const result = await handler(event);
    if ('error' in result) {
      expect(result.error).toBe('Unauthorized');
    } else {
      throw new Error('Expected result to have error');
    }
  });

  it('me returns user with totalPoints and success message', async () => {
    requireAuth.mockResolvedValue({ uid: 'abc' });
    getUserByFirebaseUid.mockResolvedValue({ id: 'abc', username: 'test', email: 'test@example.com', avatar: 1 });
    getTotalUserPoints.mockResolvedValue(42);
    const handler = createMeHandler();
    const result = await handler(event);
    if ('data' in result && 'msg' in result) {
      expect(result.data.username).toBe('test');
      expect(result.data.totalPoints).toBe(42);
      expect(result.msg).toBe('User retrieved successfully');
    } else {
      throw new Error('Expected result to have data and msg');
    }
  });

  it('me handles error if user not found', async () => {
    requireAuth.mockResolvedValue({ uid: 'abc' });
    getUserByFirebaseUid.mockResolvedValue(null);
    const handler = createMeHandler();
    const result = await handler(event);
    if ('error' in result) {
      expect(result.error).toBe('User not found in database');
    } else {
      throw new Error('Expected result to have error');
    }
  });
});
