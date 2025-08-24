import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedWords() {
  console.log('🌱 Seeding words into candybag_object_word...');

  const words = [
    { id: 1, word: 'BANAN', ref: 'banana', groupId: 1, level: 1, help: 'En gul frukt', hasImage: true },
    { id: 2, word: 'CYKEL', ref: 'bike', groupId: 3, level: 2, help: 'Det är ett fordon med två hjul som du trampar på för att åka framåt', hasImage: true },
    { id: 3, word: 'BIL', ref: 'car', groupId: 3, level: 1, help: 'Ett fordon med fyra hjul', hasImage: true },
    { id: 4, word: 'KATT', ref: 'cat', groupId: 6, level: 1, help: 'Mjau', hasImage: true },
    { id: 5, word: 'DATOR', ref: 'computer', groupId: 4, level: 1, help: 'En maskin som kan tänka snabbt och hjälpa dig att spela spel, räkna, skriva och hitta information', hasImage: true },
    { id: 6, word: 'KO', ref: 'cow', groupId: 6, level: 1, help: 'Mjölken du dricker kommer förmodligen från detta djur', hasImage: true },
    { id: 7, word: 'HUS', ref: 'house', groupId: 5, level: 1, help: 'Kan man bo i', hasImage: true },
    { id: 8, word: 'SKOLA', ref: 'school', groupId: 2, level: 1, help: 'En plats där du lär dig och träffar kompisar', hasImage: true },
    { id: 9, word: 'GIRAFF', ref: 'giraffe', groupId: 6, level: 2, help: 'Djur med lång hals', hasImage: true },
    { id: 10, word: 'HUND', ref: 'dog', groupId: 6, level: 1, help: 'Husdjur som älskar hämta pinnar', hasImage: true },
    { id: 11, word: 'ÄPPLE', ref: 'apple', groupId: 1, level: 1, help: 'Det är en rund frukt som är krispig och söt, och du kan äta den som mellanmål', hasImage: true },
    { id: 12, word: 'SKO', ref: 'shoe', groupId: 8, level: 1, help: 'Något man har på fötterna när man går ut', hasImage: true },
    { id: 13, word: 'GRÄS', ref: 'grass', groupId: 9, level: 1, help: 'Spelar man fotboll på', hasImage: true },
    { id: 14, word: 'BLOMMA', ref: 'flower', groupId: 9, level: 2, help: 'Fint att ge till någon man tycker om', hasImage: true },
    { id: 15, word: 'GODIS', ref: 'candy', groupId: 1, level: 1, help: 'Gott att äta på lördagar', hasImage: true },
    { id: 16, word: 'KAKA', ref: 'cookie', groupId: 1, level: 1, help: 'Gott att äta till fika', hasImage: true },
    { id: 17, word: 'KOTTE', ref: 'pinecone', groupId: 9, level: 2, help: 'Kan du hitta i vissa sorters träd', hasImage: true },
    { id: 18, word: 'STEN', ref: 'stone', groupId: 9, level: 1, help: 'Det är en hård bit från marken som varken växer eller lever', hasImage: true },
    { id: 19, word: 'GLAS', ref: 'glass', groupId: 10, level: 1, help: 'Något man dricker ur', hasImage: true },
    { id: 20, word: 'GAFFEL', ref: 'fork', groupId: 10, level: 2, help: 'Något du använder för att plocka upp och äta mat', hasImage: true },
    { id: 21, word: 'KNIV', ref: 'knife', groupId: 10, level: 1, help: 'Använder du för att skära mat med', hasImage: true },
    { id: 22, word: 'SKED', ref: 'spoon', groupId: 10, level: 2, help: 'Använder du för att ta upp gröt med', hasImage: true }
  ];

  for (const wordData of words) {
    await prisma.word.upsert({
      where: { id: wordData.id },
      update: wordData,
      create: wordData
    });
    console.log(`✅ Added word: ${wordData.word} (${wordData.ref})`);
  }

  console.log('🎉 Words seeded successfully!');
}

async function main() {
  try {
    await seedWords();
  } catch (error) {
    console.error('❌ Error seeding words:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

export { seedWords };
