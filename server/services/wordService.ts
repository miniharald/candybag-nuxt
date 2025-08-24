import { prisma } from '@/server/utils/prismaClient';
import { ValidationError } from '@/server/utils/errors';
import type { Word, WordGroup } from '@/types/games';

export async function getAllWordGroups(): Promise<WordGroup[]> {
  try {
    const dbGroups = await prisma.wordGroup.findMany();
    
    const groups: WordGroup[] = [];
    for (const g of dbGroups) {
      if (!g.id || !g.name) {
        throw new Error('Invalid word group data structure from database');
      }
      
      groups.push({
        id: g.id,
        name: g.name
      });
    }
    
    return groups;
  } catch (error) {
    console.error('Error fetching word groups:', error);
    throw new Error('Failed to fetch word groups');
  }
}

export async function getWordsUpToLevel(level: number): Promise<Word[]> {
  if (!level || level < 1 || level > 10) {
    throw new ValidationError('Level must be between 1 and 10');
  }

  try {
    const dbWords = await prisma.word.findMany({
      where: {
        level: {
          lte: level
        }
      },
      include: {
        group: true
      }
    });
    
    const words: Word[] = [];
    for (const w of dbWords) {
      if (!w.word || !w.ref || typeof w.level !== 'number' || !w.group) {
        throw new Error('Invalid word data structure from database');
      }
      
      words.push({
        word: w.word,
        ref: w.ref,
        group: {
          id: w.group.id,
          name: w.group.name
        },
        level: w.level,
        help: w.help ?? undefined,
        hasImage: Boolean(w.hasImage)
      });
    }
    
    return words;
  } catch (error) {
    if (error instanceof ValidationError) {
      throw error;
    }
    console.error('Error fetching words:', error);
    throw new Error('Failed to fetch words');
  }
}
