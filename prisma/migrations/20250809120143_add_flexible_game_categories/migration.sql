/*
  Warnings:

  - You are about to drop the column `type` on the `candybag_point` table. All the data in the column will be lost.
  - You are about to drop the `candybag_object_word` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `candybag_usersettings` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `categoryId` to the `candybag_point` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `candybag_object_word` DROP FOREIGN KEY `candybag_object_word_groupId_fkey`;

-- DropForeignKey
ALTER TABLE `candybag_usersettings` DROP FOREIGN KEY `candybag_usersettings_userId_fkey`;

-- AlterTable
ALTER TABLE `candybag_point` DROP COLUMN `type`,
    ADD COLUMN `categoryId` INTEGER NOT NULL;

-- DropTable
DROP TABLE `candybag_object_word`;

-- DropTable
DROP TABLE `candybag_usersettings`;

-- CreateTable
CREATE TABLE `candybag_game_category` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `displayName` VARCHAR(191) NOT NULL,
    `icon` VARCHAR(191) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `candybag_game_category_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `candybag_user_game_setting` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` VARCHAR(191) NOT NULL,
    `categoryId` INTEGER NOT NULL,
    `level` INTEGER NOT NULL DEFAULT 1,

    UNIQUE INDEX `candybag_user_game_setting_userId_categoryId_key`(`userId`, `categoryId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `candybag_word` (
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
ALTER TABLE `candybag_point` ADD CONSTRAINT `candybag_point_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `candybag_game_category`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candybag_user_game_setting` ADD CONSTRAINT `candybag_user_game_setting_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `candybag_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candybag_user_game_setting` ADD CONSTRAINT `candybag_user_game_setting_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `candybag_game_category`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candybag_word` ADD CONSTRAINT `candybag_word_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `candybag_wordgroup`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
