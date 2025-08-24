-- AlterTable
ALTER TABLE `candybag_point` MODIFY `type` ENUM('spelling', 'math', 'reading') NOT NULL;

-- AlterTable
ALTER TABLE `candybag_usersettings` ADD COLUMN `readingLevel` INTEGER NOT NULL DEFAULT 1;
