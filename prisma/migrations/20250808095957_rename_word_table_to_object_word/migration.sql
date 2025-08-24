/*
  Warnings:

  - You are about to drop the `candybag_word` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `candybag_word` DROP FOREIGN KEY `candybag_word_groupId_fkey`;

-- DropTable
DROP TABLE `candybag_word`;

-- CreateTable
CREATE TABLE `candybag_object_word` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `word` VARCHAR(191) NOT NULL,
    `ref` VARCHAR(191) NOT NULL,
    `groupId` INTEGER NOT NULL,
    `level` INTEGER NOT NULL,
    `help` VARCHAR(191) NULL,
    `hasImage` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `candybag_object_word` ADD CONSTRAINT `candybag_object_word_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `candybag_wordgroup`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
