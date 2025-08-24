-- CreateTable
CREATE TABLE `candybag_game_point` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` VARCHAR(191) NOT NULL,
    `gameId` INTEGER NOT NULL,
    `level` INTEGER NOT NULL,
    `value` INTEGER NOT NULL DEFAULT 0,
    `lastPlayed` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `candybag_game_point_userId_gameId_level_key`(`userId`, `gameId`, `level`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `candybag_game_point` ADD CONSTRAINT `candybag_game_point_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `candybag_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `candybag_game_point` ADD CONSTRAINT `candybag_game_point_gameId_fkey` FOREIGN KEY (`gameId`) REFERENCES `candybag_game`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
