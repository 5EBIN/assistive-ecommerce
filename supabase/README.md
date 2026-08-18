# supabase/

Holds Supabase project config that lives outside Prisma's schema: Storage
bucket policies, Auth email templates, and any SQL run directly in the
Supabase SQL editor (e.g. Row Level Security policies for Storage objects).

Prisma owns the application schema (`prisma/schema.prisma`) and migrations;
this folder is for the pieces of the Supabase project that Prisma doesn't
manage.
