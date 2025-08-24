/*
  Warnings:

  - The primary key for the `candybag_user` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `firebaseUid` on the `candybag_user` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `candybag_point` DROP FOREIGN KEY `candybag_point_userId_fkey`;

-- DropForeignKey
ALTER TABLE `candybag_usersettings` DROP FOREIGN KEY `candybag_usersettings_userId_fkey`;

-- DropIndex
DROP INDEX `candybag_point_userId_fkey` ON `candybag_point`;

-- DropIndex
DROP INDEX `candybag_user_firebaseUid_key` ON `candybag_user`;

-- AlterTable
ALTER TABLE `candybag_point` MODIFY `userId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `candybag_user` DROP PRIMARY KEY,
    DROP COLUMN `firebaseUid`,
    MODIFY `id` VARCHAR(191) NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `candybag_usersettings` MODIFY `userId` VARCHAR(191) NOT NULL;

-- AddForeignKey
ALTER TABLE `candybag_point` ADD CONSTRAINT `candybag_point_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `candybag_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candybag_usersettings` ADD CONSTRAINT `candybag_usersettings_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `candybag_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
