-- CreateTable
CREATE TABLE `candybag_game_problem` (
    `id` VARCHAR(191) NOT NULL,
    `nr1` INTEGER NOT NULL,
    `nr2` INTEGER NOT NULL,
    `operation` VARCHAR(191) NOT NULL,
    `answer` INTEGER NOT NULL,
    `gameType` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `expiresAt` DATETIME(3) NOT NULL,

    INDEX `candybag_game_problem_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
