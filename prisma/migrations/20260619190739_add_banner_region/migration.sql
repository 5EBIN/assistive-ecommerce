-- CreateEnum
CREATE TYPE "BannerRegion" AS ENUM ('PRIMARY', 'SECONDARY');

-- AlterTable
ALTER TABLE "Banner" ADD COLUMN     "region" "BannerRegion" NOT NULL DEFAULT 'PRIMARY';
