import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedWordGroups() {
  console.log('📚 Seeding word groups...');

  const wordGroups = [
    { id: 1, name: 'Mat & Frukt' },
    { id: 2, name: 'Utbildning' },
    { id: 3, name: 'Fordon' },
    { id: 4, name: 'Teknik' },
    { id: 5, name: 'Byggnader' },
    { id: 6, name: 'Djur' },
    { id: 7, name: 'Kläder & Accessoarer' },
    { id: 8, name: 'Kläder' },
    { id: 9, name: 'Natur' },
    { id: 10, name: 'Hushåll' }
  ];

  for (const groupData of wordGroups) {
    await prisma.wordGroup.upsert({
      where: { id: groupData.id },
      update: { name: groupData.name },
      create: groupData
    });
    console.log(`✅ Added word group: ${groupData.name} (ID: ${groupData.id})`);
  }

  console.log('📚 Word groups seeded successfully!');
}

async function main() {
  try {
    await seedWordGroups();
  } catch (error) {
    console.error('❌ Error seeding word groups:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

export { seedWordGroups };
