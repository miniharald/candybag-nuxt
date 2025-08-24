import { describe, it, expect, vi } from 'vitest';
import { useGameNavigation } from '../../composables/useGameNavigation';

const push = vi.fn();
vi.mock('vue-router', () => ({
  useRouter: () => ({ push })
}));

describe('useGameNavigation', () => {
  it('should call router.push with /games', async () => {
    const { useGameNavigation } = await import('../../composables/useGameNavigation');
    const { goToGamesMenu } = useGameNavigation();
    goToGamesMenu();
    expect(push).toHaveBeenCalledWith('/games');
  });
});
