-- DropForeignKey
ALTER TABLE `compte` DROP FOREIGN KEY `compte_hotel_id_fkey`;

-- DropIndex
DROP INDEX `compte_hotel_id_fkey` ON `compte`;

-- AlterTable
ALTER TABLE `compte` MODIFY `hotel_id` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `compte` ADD CONSTRAINT `compte_hotel_id_fkey` FOREIGN KEY (`hotel_id`) REFERENCES `hotel`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
