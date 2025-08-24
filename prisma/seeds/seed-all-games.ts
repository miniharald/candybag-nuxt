#!/usr/bin/env node

import { PrismaClient } from '@prisma/client';
import { GameId } from '../../constants/gameIds.js';

const prisma = new PrismaClient();

async function main() {
  try {
    const readingCategory = await prisma.gameCategory.upsert({
      where: { name: 'reading' },
      update: {},
      create: {
        name: 'reading',
        displayName: 'Läsning',
        icon: 'mdi:book-open-variant',
        isActive: true
      }
    });

    const spellingCategory = await prisma.gameCategory.upsert({
      where: { name: 'spelling' },
      update: {},
      create: {
        name: 'spelling',
        displayName: 'Stavning',
        icon: 'mdi:spellcheck',
        isActive: true
      }
    });

    const mathCategory = await prisma.gameCategory.upsert({
      where: { name: 'math' },
      update: {},
      create: {
        name: 'math',
        displayName: 'Matematik',
        icon: 'mdi:calculator',
        isActive: true
      }
    });

    const games = [
      {
        id: parseInt(GameId.SPELL),
        identifier: 'spell',
        name: 'Bokstavera',
        description: 'Stava ordet du hör',
        icon: 'mdi:keyboard',
        route: '/games/spelling/spell',
        categoryId: spellingCategory.id,
        sortOrder: 1
      },
      {
        id: parseInt(GameId.HANGMAN),
        identifier: 'hangman',
        name: 'Hänga gubbe',
        description: 'Gissa ordet genom att välja bokstäver',
        icon: 'mdi:emoticon-dead',
        route: '/games/spelling/hangman',
        categoryId: spellingCategory.id,
        sortOrder: 2
      },
      {
        id: parseInt(GameId.HUNT),
        identifier: 'hunt',
        name: 'Taljakt',
        description: 'Hitta rätt svar bland alternativen',
        icon: 'mdi:target',
        route: '/games/math/hunt',
        categoryId: mathCategory.id,
        sortOrder: 1
      },
      {
        id: parseInt(GameId.JOURNEY),
        identifier: 'journey',
        name: 'Matteresan',
        description: 'Räkna ut enkla mattetal',
        icon: 'mdi:calculator',
        route: '/games/math/journey',
        categoryId: mathCategory.id,
        sortOrder: 2
      },
      {
        id: parseInt(GameId.CROCODILE),
        identifier: 'crocodile',
        name: 'Krokodilen',
        description: 'Jämför tal med krokodilen',
        icon: 'mdi:greater-than',
        route: '/games/math/crocodile',
        categoryId: mathCategory.id,
        sortOrder: 3
      },
      {
        id: parseInt(GameId.CATEGORIZE),
        identifier: 'categorize',
        name: 'Kategorisera',
        description: 'Välj ord som hör till den angivna kategorin',
        icon: 'mdi:format-list-group',
        route: '/games/reading/categorize',
        categoryId: readingCategory.id,
        sortOrder: 1
      }
    ];

    for (const gameData of games) {
      const game = await prisma.game.upsert({
        where: { identifier: gameData.identifier },
        update: {
          name: gameData.name,
          description: gameData.description,
          icon: gameData.icon,
          route: gameData.route,
          categoryId: gameData.categoryId,
          isActive: true,
          sortOrder: gameData.sortOrder
        },
        create: {
          ...gameData,
          isActive: true
        }
      });

    }

    
  } catch (error) {
    console.error('Error creating games:', error);
  } finally {
    await prisma.$disconnect();
  }
}

export { main as seedAllGames };
