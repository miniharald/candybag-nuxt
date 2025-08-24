import { setActivePinia, createPinia } from 'pinia'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useGamesStore } from '../../stores/gamesStore'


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


import { api } from '../../utils/api'
const mockedApi = vi.mocked(api);

describe('gamesStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('loads games from API', async () => {
    const mockGames = [{ id: 1, name: 'Math' }, { id: 2, name: 'Reading' }]
  mockedApi.get.mockResolvedValueOnce({ games: mockGames })

    const store = useGamesStore()
    await store.fetchGames()
    expect(store.games).toEqual(mockGames)
    expect(api.get).toHaveBeenCalledWith('/api/games')
  })

  it('handles API errors gracefully', async () => {
  mockedApi.get.mockRejectedValueOnce(new Error('API Error'))
    const store = useGamesStore()
    await store.fetchGames()
    expect(store.games).toEqual([])
  })
})

