

import { describe, it, expect, vi, beforeEach } from 'vitest';

const userStoreMock = {
	getLevelForCategory: vi.fn().mockReturnValue(2),
	addGamePoints: vi.fn().mockResolvedValue(true)
};

vi.mock('../../stores/userStore', () => ({
	useUserStore: () => userStoreMock
}));

vi.mock('../../constants/gameIds', () => ({
	getGameCategory: vi.fn().mockReturnValue('math')
}));

describe('useGamePoints', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		userStoreMock.getLevelForCategory.mockReturnValue(2);
		userStoreMock.addGamePoints.mockResolvedValue(true);
	});

	it('awards game points successfully', async () => {
		const { useGamePoints } = await import('../../composables/useGamePoints');
		const { awardGamePoints } = useGamePoints();
		const result = await awardGamePoints('game1', 5, 3);
		expect(result).toBe(true);
	});

	it('awards points using awardPoints', async () => {
		const { useGamePoints } = await import('../../composables/useGamePoints');
		const { awardPoints } = useGamePoints();
		const result = await awardPoints('game2', 10);
		expect(result).toBe(true);
	});

	it('handles errors when awarding points', async () => {
		userStoreMock.addGamePoints.mockImplementationOnce(() => { throw new Error('fail'); });
		const { useGamePoints } = await import('../../composables/useGamePoints');
		const { awardGamePoints } = useGamePoints();
		const result = await awardGamePoints('game3', 1, 1);
		expect(result).toBe(false);
	});
});
