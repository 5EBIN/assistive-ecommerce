-- AlterEnum
BEGIN;
CREATE TYPE "BannerRegion_new" AS ENUM ('HERO', 'SECONDARY', 'PROMO');
ALTER TABLE "Banner" ALTER COLUMN "region" DROP DEFAULT;
ALTER TABLE "Banner" ALTER COLUMN "region" TYPE "BannerRegion_new" USING ("region"::text::"BannerRegion_new");
ALTER TYPE "BannerRegion" RENAME TO "BannerRegion_old";
ALTER TYPE "BannerRegion_new" RENAME TO "BannerRegion";
DROP TYPE "BannerRegion_old";
ALTER TABLE "Banner" ALTER COLUMN "region" SET DEFAULT 'HERO';
COMMIT;

-- AlterTable
ALTER TABLE "Banner" ADD COLUMN     "imagePath" TEXT NOT NULL,
ALTER COLUMN "region" SET DEFAULT 'HERO';

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "dealEndsAt" TIMESTAMP(3),
ADD COLUMN     "dealLabel" TEXT,
ADD COLUMN     "dealPriceNpr" INTEGER;
