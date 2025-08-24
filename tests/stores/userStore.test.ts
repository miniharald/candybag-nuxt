import { setActivePinia, createPinia } from 'pinia';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useUserStore } from '../../stores/userStore';

vi.mock('../../utils/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...(actual as any),
    api: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
    },
  };
});

import { api } from '../../utils/api';
const mockedApi = vi.mocked(api);

describe('userStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });


  it('loads user from API', async () => {
    const mockUser = {
      id: '1',
      username: 'Test User',
      email: 'test@example.com',
      avatar: 1,
      points: {},
      gameSettings: []
    };
    mockedApi.get.mockResolvedValueOnce(mockUser);
    const store = useUserStore();
    await store.fetchUserInfo();
    expect(store.user).toMatchObject(mockUser);
    expect(api.get).toHaveBeenCalledWith('/api/user/me');
  });


  it('handles API errors gracefully', async () => {
    mockedApi.get.mockRejectedValueOnce(new Error('API Error'));
    const store = useUserStore();
    await expect(store.fetchUserInfo()).rejects.toThrow('API Error');
    expect(store.user.id).toBe('');
  });
});
