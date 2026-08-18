-- NOTE: Prisma's diff wanted to DROP the brands_trgm_idx/products_search_idx/
-- products_trgm_idx indexes here because schema.prisma has no @@index
-- declaration for them (they're hand-maintained GIN/trgm indexes from the
-- search feature). Intentionally NOT dropping them — see the warning in
-- CLAUDE.md's Conventions section about reviewing generated migrations.

-- AlterTable
ALTER TABLE "ProductImage" ADD COLUMN     "path" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "AdminAuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminAuditLog_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AdminAuditLog" ADD CONSTRAINT "AdminAuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
