-- These extensions are installed by Supabase's own bootstrap (outside Prisma's migration
-- history), but weren't declared in schema.prisma until now. Declaring + recording them here
-- stops `prisma migrate dev` from permanently seeing them as drift and demanding a reset.
-- IF NOT EXISTS makes this a no-op against the already-provisioned local/Supabase database.
CREATE EXTENSION IF NOT EXISTS "pgcrypto" SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "pg_net" SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "pg_graphql" SCHEMA "graphql";
CREATE EXTENSION IF NOT EXISTS "supabase_vault" SCHEMA "vault";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" SCHEMA "extensions";

-- AlterTable
ALTER TABLE "Review" ADD COLUMN     "adminResponse" TEXT,
ADD COLUMN     "adminResponseAt" TIMESTAMP(3);
