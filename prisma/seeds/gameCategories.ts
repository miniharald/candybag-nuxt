import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedGameCategories() {
  console.log('🎮 Seeding game categories...');

  const categories = [
    {
      name: 'spelling',
      displayName: 'Stavning',
      icon: 'mdi:spellcheck',
      isActive: true
    },
    {
      name: 'math',
      displayName: 'Matte',
      icon: 'mdi:calculator',
      isActive: true
    },
    {
      name: 'reading',
      displayName: 'Läsning',
      icon: 'mdi:book-open-variant',
      isActive: true
    },
    {
      name: 'english',
      displayName: 'Engelska',
      icon: 'mdi:flag',
      isActive: false
    }
  ];

  for (const category of categories) {
    await prisma.gameCategory.upsert({
      where: { name: category.name },
      update: {
        displayName: category.displayName,
        icon: category.icon,
        isActive: category.isActive
      },
      create: category
    });
    console.log(`✅ Created/updated category: ${category.displayName}`);
  }

  console.log('🎮 Game categories seeded successfully!');
}

async function main() {
  try {
    await seedGameCategories();
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();

export { seedGameCategories };
