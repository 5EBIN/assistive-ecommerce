# Assistive E-Commerce

A single-merchant **electronics** store for the **Nepal market** (NPR) — customer storefront plus a permission-gated admin panel, built as one full-stack Next.js app.

Not a marketplace: one seller, one catalogue. **That constraint is the point.** Most e-commerce platforms are built for teams — a merchandiser, a stock controller, a fulfilment desk — and hand a solo shop owner the coordination overhead of all three. Here there is one person doing everything between serving customers, so the admin panel is designed around that: the work that repeats daily is reachable in one click, and the things that need attention come *find you* instead of waiting to be discovered.

**What that looks like in practice:**

- **Stock is edited where you're already looking.** The inventory table takes a new quantity inline — type, tab out, done. No open-the-product, scroll, edit, save round-trip for the one number that changes most often. Variants edit the same way in the same table.
- **Low stock finds you.** A live count sits in the admin sidebar on every page, computed across products *and* variants, so you learn you're about to sell out from the screen you're already on — not from a customer complaint. The dashboard shows the same alert with the actual items.
- **The dashboard answers "what needs me today?"** Revenue and orders over 30 days each with the change against the prior 30, one "needs action" figure combining unpaid orders and delivery requests still awaiting dispatch, plus low stock and top sellers.
- **Bulk actions for catalogue chores.** Select many products and set visibility (active / draft / out of stock) or flip Featured and Bestseller flags in one request, instead of editing them one at a time. Orders bulk-update status and fulfilment stage the same way.
- **Duplicate a product** to list the next model in a range without re-typing shared specs.
- **Delivery is deliberately lightweight.** Ticking delivery at checkout captures address, contact, and free-text instructions and flags the order — that's it. No courier accounts, no zone tables, no rate rules to maintain, because the offline logistics the owner already uses does the actual delivering. The admin just shows the details to hand over.
- **No IT admin required.** Tax/VAT is a rate plus one global on/off switch in Settings, and store name, contact, and logo are editable in the panel — not values a developer has to redeploy.
- **The seams for growth are already in.** Every action runs through a named permission rather than an `isAdmin` flag, and every admin mutation is written to an audit log. The day the shop hires staff and wants a stock-only or orders-only login, that's configuration — not a rewrite.

## Coming soon

- **Built-in chat integration** — an assistant embedded in the app that understands both the admin and customer sides: it knows the catalogue, orders, and store settings, is aware of every page route so it can take you straight there, and can walk a customer all the way through buying a product.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) — UI and API in one app |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS |
| ORM / DB | Prisma + PostgreSQL (Supabase) |
| Auth | Supabase Auth (`@supabase/ssr`, cookie sessions) |
| Images | Supabase Storage (`product-images`, `banner-images` buckets) |
| Validation | zod, server-side on every mutation |
| Payments | connectIPS (NCHL) — **not yet integrated**, see below |

Backend logic lives in Route Handlers under [src/app/api/](src/app/api/); there is no separate server.

## Getting started

```bash
npm install
cp .env.local.example .env.local   # then fill in the values
npm run db:migrate                 # apply migrations
npm run db:seed                    # roles, permissions, settings, demo catalogue
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Admin panel is at `/admin`.

### Environment

See [.env.local.example](.env.local.example). You need a Supabase project (or a local Supabase stack) for the database, auth, and storage:

- `DATABASE_URL` (pooled) and `DIRECT_URL` (direct, for migrations)
- `SHADOW_DATABASE_URL` — a **persistent** `prisma_shadow` database; see the migrations note below
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`

### Scripts

| Script | Does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js dev server / production build / serve |
| `npm run lint` | ESLint |
| `npm run db:migrate` | `prisma migrate dev` — the way schema changes are made |
| `npm run db:migrate:deploy` | Apply migrations in production |
| `npm run db:seed` | Seed roles/permissions/settings/catalogue (idempotent upserts) |
| `npm run db:generate` | Regenerate the Prisma client |

### Making yourself an admin

Registration ([`/api/auth/register`](src/app/api/auth/register/route.ts)) always assigns the **Customer** role. The seed creates a **Super Admin** role holding all 20 permission keys. To get into `/admin`, point your `User.roleId` at that role once, directly in the database.

## What's built

**Storefront** — homepage with banner carousel and product rails, category listing with a faceted filter sidebar (brand, price, spec attributes) and sorting, full-text + trigram search with autocomplete, product detail page (gallery, variants, grouped specs, reviews), cart, checkout with the optional delivery request, order history with re-order, reviews on purchased products, static content pages.

**Admin** — the full surface behind the workflow described above: dashboard, product CRUD with images/specs/variants, categories, brands, spec attributes, inventory, orders with filters and printable invoices, customers with block/suspend, coupons and deals, banners and static pages, review moderation, store/tax settings.

**Not built yet** — connectIPS payment integration (step 11; needs UAT credentials from NCHL, so it was deliberately left last — the `Payment` model exists but no real payment records flow through it) and the full CSV product import (stub only).

## Architecture notes

- **Permissions, not an `isAdmin` flag.** `User → Role → RolePermission → Permission`. Every admin page checks [`can(user, key)`](src/lib/permissions.ts) and every admin route handler calls [`requirePermission(key)`](src/lib/requirePermission.ts). One role ships today (Super Admin); adding staff roles later needs no structural change.
- **Audit log.** Admin mutations write an `AdminAuditLog` row (actor, action, entity, timestamp) via [src/lib/auditLog.ts](src/lib/auditLog.ts), so nothing is retroactively unaudited.
- **Money is integers.** NPR stored as whole rupees, formatted only for display ([src/lib/format.ts](src/lib/format.ts)).
- **Tax is a switch.** `tax_enabled` / `tax_rate` live in `Setting` rows; turning the toggle off removes the VAT line everywhere.
- **Server Components by default**; Client Components only where interaction requires them.
- **Auth session refresh** runs in [src/proxy.ts](src/proxy.ts) across all non-static routes.

## Database & migrations

Schema changes go through `prisma migrate dev` — **never** `db push`. The project is baselined on real migration history (`prisma/migrations/0_init`) so it can deploy with `prisma migrate deploy`.

Two things to know:

1. Some DB objects are invisible to `schema.prisma` — Postgres extensions, and the full-text search trigger functions in `20260619023314_search_triggers`. Always generate migrations with `--create-only` and read the SQL before applying, so an auto-generated diff never silently drops one. The three GIN indexes (`brands_trgm_idx`, `products_trgm_idx`, `products_search_idx`) *are* declared in the schema for exactly this reason; if a migration wants to `DROP` one, the annotation has drifted — fix it rather than deleting the line.
2. `SHADOW_DATABASE_URL` must point at a persistent `prisma_shadow` database (`CREATE DATABASE prisma_shadow;` once). Supabase's always-connected internal services can block the `DROP DATABASE` Prisma issues against a transient shadow DB and hang the migration on an advisory lock.

## Deployment

Targets a **Node runtime** (Vercel Node, not Edge) — connectIPS token signing needs Node's `crypto` and the merchant `.pfx` certificate, loaded from an env var rather than a file path on serverless. Credentials and the certificate are secrets and are never committed.

## Repo layout

```
src/app/(storefront)/   customer-facing pages
src/app/admin/          admin panel (permission-gated)
src/app/api/            route handlers — the backend
src/components/         storefront/ and admin/ UI
src/lib/                auth, permissions, prisma, pricing, search, settings, validation
prisma/                 schema.prisma, migrations, seed.ts
supabase/               Supabase-side config Prisma doesn't own (storage policies, email templates)
docs/                   static HTML mockups — the visual reference for storefront and admin
```

Further project context, scope decisions, and conventions live in [CLAUDE.md](CLAUDE.md).
