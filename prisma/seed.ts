import { PrismaClient } from '@prisma/client';
import { seedWords } from './seeds/words';
import { seedWordGroups } from './seeds/wordGroups';
import { seedGameCategories } from './seeds/gameCategories';
import { seedAllGames } from './seeds/seed-all-games';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting unified database seeding...');
  try {
    // Seed game categories first
    await seedGameCategories();

    // Seed word groups
    await seedWordGroups();

    // Seed words
    await seedWords();

  // Seed all games
  await seedAllGames();

    console.log('✅ Unified database seeding completed!');
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
