/*
  Warnings:

  - You are about to alter the column `type` on the `candybag_point` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Enum(EnumId(0))`.

*/
-- AlterTable
ALTER TABLE `candybag_point` MODIFY `type` ENUM('spelling', 'math') NOT NULL;
