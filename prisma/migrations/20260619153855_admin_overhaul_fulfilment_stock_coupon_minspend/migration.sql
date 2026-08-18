-- CreateEnum
CREATE TYPE "FulfilmentStage" AS ENUM ('NOT_APPLICABLE', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED');

-- AlterTable
ALTER TABLE "Coupon" ADD COLUMN     "minSpendNpr" INTEGER;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "fulfilmentStage" "FulfilmentStage" NOT NULL DEFAULT 'NOT_APPLICABLE';

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "lowStockThreshold" INTEGER NOT NULL DEFAULT 5;

-- AlterTable
ALTER TABLE "ProductVariant" ADD COLUMN     "lowStockThreshold" INTEGER NOT NULL DEFAULT 5;
