import { describe, it, expect, vi, beforeEach } from 'vitest';

// Dependency injection for prisma
function createWordService(prisma: any) {
  async function getAllWordGroups() {
    const dbGroups = await prisma.wordGroup.findMany();
    const groups: any[] = [];
    for (const g of dbGroups) {
      if (!g.id || !g.name) throw new Error('Invalid word group data structure from database');
      groups.push({ id: g.id, name: g.name });
    }
    return groups;
  }

  async function getWordsUpToLevel(level: number) {
    if (!level || level < 1 || level > 10) throw new Error('Level must be between 1 and 10');
    const dbWords = await prisma.word.findMany({
      where: { level: { lte: level } },
      include: { group: true }
    });
    const words: any[] = [];
    for (const w of dbWords) {
      if (!w.word || !w.ref || typeof w.level !== 'number' || !w.group) throw new Error('Invalid word data structure from database');
      words.push({
        word: w.word,
        ref: w.ref,
        group: { id: w.group.id, name: w.group.name },
        level: w.level,
        help: w.help ?? undefined,
        hasImage: Boolean(w.hasImage)
      });
    }
    return words;
  }

  return { getAllWordGroups, getWordsUpToLevel };
}

describe('wordService', () => {
  let prismaMock: any;
  let service: any;

  beforeEach(() => {
    prismaMock = {
      wordGroup: { findMany: vi.fn() },
      word: { findMany: vi.fn() }
    };
    service = createWordService(prismaMock);
  });

  it('getAllWordGroups returns mapped groups for valid data', async () => {
    prismaMock.wordGroup.findMany.mockResolvedValue([
      { id: 1, name: 'Animals' },
      { id: 2, name: 'Fruits' }
    ]);
    const result = await service.getAllWordGroups();
    expect(result).toHaveLength(2);
    expect(result[0].name).toBe('Animals');
  });

  it('getAllWordGroups throws error for invalid data', async () => {
    prismaMock.wordGroup.findMany.mockResolvedValue([{ id: null, name: 'Animals' }]);
    await expect(service.getAllWordGroups()).rejects.toThrow('Invalid word group data structure from database');
  });

  it('getWordsUpToLevel returns mapped words for valid data', async () => {
    prismaMock.word.findMany.mockResolvedValue([
      { word: 'cat', ref: 'CAT', level: 1, group: { id: 1, name: 'Animals' }, help: 'A pet', hasImage: true }
    ]);
    const result = await service.getWordsUpToLevel(1);
    expect(result).toHaveLength(1);
    expect(result[0].word).toBe('cat');
    expect(result[0].group.name).toBe('Animals');
    expect(result[0].hasImage).toBe(true);
  });

  it('getWordsUpToLevel throws error for invalid level', async () => {
    await expect(service.getWordsUpToLevel(0)).rejects.toThrow('Level must be between 1 and 10');
    await expect(service.getWordsUpToLevel(11)).rejects.toThrow('Level must be between 1 and 10');
  });

  it('getWordsUpToLevel throws error for invalid word data', async () => {
    prismaMock.word.findMany.mockResolvedValue([{ word: null, ref: 'CAT', level: 1, group: { id: 1, name: 'Animals' } }]);
    await expect(service.getWordsUpToLevel(1)).rejects.toThrow('Invalid word data structure from database');
  });
});
