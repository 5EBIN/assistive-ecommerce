# CLAUDE.md — Electronics E-Commerce Store

Development guide and project context for Claude Code. Read this before starting work.

## What we're building

A single-merchant **electronics** e-commerce store for the **Nepal market** (currency: NPR). Customers browse an electronics catalogue, filter by brand/price/specs, view detailed product pages, add to cart, and pay via **connectIPS**. There is a customer-facing storefront and an **admin panel** for managing the store.

This is **not** a marketplace — one seller, not multiple vendors.

## Tech stack (decided — do not substitute)

| Layer | Choice |
|---|---|
| Framework | **Next.js 16.2.9, App Router** (full-stack — frontend + Route Handlers as backend). Originally pinned to 14, but 14.2.x had unpatched critical CVEs (DoS/SSRF/cache-poisoning) with no newer 14.x release, so the project moved to the latest stable 16.x release instead of 15 — earlier 16.x patches (e.g. 16.1.7) still carried unpatched high-severity advisories per `npm audit`, only 16.2.9 is clean. `cookies()`/`headers()`/`params` are async (Next 15+ change) — every call site must `await` them. React stays on 18 (Next 16 still supports it as a peer). |
| Language | **TypeScript** everywhere |
| Styling | **Tailwind CSS** |
| ORM | **Prisma** |
| Database | **PostgreSQL** (Supabase Pro in production) |
| Auth | **Supabase Auth** (bundled with the DB) |
| Payments | **connectIPS (NCHL)** — redirect + certificate signing |
| Image storage | **Supabase Storage** |
| Hosting | TBC — Vercel (Node runtime, NOT Edge) or a Node-capable host. connectIPS signing needs Node + the .pfx cert. |

**Architecture note:** This is a single Next.js app, not a monorepo and not a separate backend. Backend logic lives in Route Handlers (`app/api/.../route.ts`). All payment signing/validation runs server-side in the Node runtime.

## Design direction

- Clean, light UI with a **blue accent** (`#0562B0`), generous spacing, clear product cards.
- **Faceted filter sidebar** (left) on category/search pages: brand, price range slider, spec attributes.
- **Simple top navigation** with a category menu — prioritise easy browsing.
- **Merchandised homepage**: hero banners, deal grids with discount badges, category carousels.
- **Product detail page**: image gallery, title/brand, rating, price block with discount %, highlights, **grouped specifications table**, warranty display (informational only), variant selector, stock status, reviews.

Do NOT reference or copy any real retailer's branding, logos, or assets. The design is described by behaviour, not by brand.

A static HTML/CSS mockup of the storefront (home/listing view + PDP) lives at `docs/storefront_mockup.html` — open it in a browser for the exact visual reference (colors, spacing, card layout, PDP layout) when building the real components.

## Scope — build these

### Customer storefront
- Category browsing + mega/category menu
- Product search with autocomplete and a useful empty state
- Faceted filtering (brand, price slider, spec attributes) + sorting (price, newest, relevance, rating) + clear-all
- Product detail page (see Design direction)
- Cart: add/remove, qty adjust, **live total items + total price**, persisted, out-of-stock awareness
- Checkout → connectIPS payment
- **Delivery (lightweight):** at checkout, an optional **delivery tick box**. When selected, capture **delivery address + contact details + delivery instructions** (free text). The order is flagged as a delivery request. **No delivery fee, no rate/zone calc, no courier integration, no tracking** — the client's offline logistics fulfils it.
- Customer accounts: register, login, password reset, profile, saved addresses
- Order history: list, detail, payment status, re-order
- Reviews & ratings: submit (on purchased products), view average + breakdown
- Error/edge states: inline form validation, friendly 404, clear out-of-stock / payment-failed messaging

### Admin panel
- Auth with optional 2FA
- **Single admin role now, but built on a Role→Permission model** (see "Upgrade-ready" below)
- Dashboard: sales/orders/revenue today, low-stock alerts, pending orders, top sellers
- Catalogue: CRUD products; grouped **technical specs**; warranty info; **variants** (colour/storage/model); SKU; flags (Featured/Bestseller/New); visibility (active/draft/out-of-stock)
- Categories (nestable), brands, filterable attributes, top-nav ordering
- Inventory: stock per product/variant, auto status, low-stock alerts
- Orders: list + filters, detail, status updates, refunds/cancellations, invoices; **see delivery requests with address/contact/instructions to hand to offline logistics**
- Payments: connectIPS txn status per order, filter by paid/failed/pending, transaction report
- Customers: list, detail + order history, block/suspend
- Promotions: coupons (%/fixed, expiry, usage limits), product/category discounts, scheduled deals
- Content: homepage banners/carousels, deal grids, static pages (About/Contact/Terms/Privacy/Returns)
- Reviews moderation: approve/remove/respond
- Reports: sales by date/category/product, CSV/Excel export, inventory + best/worst sellers
- Settings: store info (name/logo/contact/currency), **tax/VAT with global on/off toggle**, email/notification templates, connectIPS credentials

## Admin user stories (detailed acceptance criteria)

Elaborates the "Admin panel" scope above into per-feature acceptance criteria. Section numbers are for cross-reference only, not a build order — see "Build order" below for sequencing.

**5.1 Admin Authentication & Roles** — secure login with optional 2FA; role-and-permission structure works with a single role today; **admin action audit log** (who changed what, when) for accountability. *(The audit log is new — not covered by any existing build-order step. See "Upgrade-ready seams" #4.)*

**5.2 Dashboard** — today's sales/orders/revenue at a glance; low-stock alerts and pending orders surfaced up front; top-selling products/categories. *(Still a placeholder page — not yet built.)*

**5.3 Product/Catalogue** — add/edit/delete with **images**, description, price; grouped technical specs; warranty info; variants (colour/storage/model); SKU; Featured/Bestseller/New flags; visibility toggle (active/draft/out-of-stock); CSV import entry point (placeholder). *(Built in step 3, except **image upload** — there's no Supabase Storage wiring yet, so `ProductImage` rows can't actually be created from the admin UI. Gap to close.)*

**5.4 Category, Brand & Filter Management** — nestable categories; brand list; filterable spec attributes; reorder categories in top nav. *(Built in step 3 — nav ordering is a numeric `navOrder` field, not drag-and-drop, which satisfies the requirement without the extra UI complexity.)*

**5.5 Inventory/Stock** — set/update stock per product or variant; stock status updates automatically; low-stock alerts. *(Stock fields built in step 3; auto status reflected throughout storefront. Low-stock alerting itself isn't built — ties into the Dashboard gap above.)*

**5.6 Order Management** — list with filters (status, date, customer, payment); full detail; status updates; refunds/cancellations; generate and print invoices. *(Built in step 6. "Payment" filtering uses `Order.status` as a stand-in until step 11 adds real `Payment` records.)*

**5.7 Payment Management (connectIPS)** — payment status + connectIPS txn ID per order; filter by paid/failed/pending; transaction report. *(Deferred with connectIPS to step 11 — no real payment data exists until then.)*

**5.8 Customer Management** — list registered customers; see a customer's order history/details; block/suspend. *(Maps to step 7, alongside the audit log/image upload/dashboard gaps. `User.blocked` exists in the schema but has no admin UI yet.)*

**5.9 Promotions & Discounts** — coupons (%/fixed, expiry, usage limits); product/category discounts; scheduled deals. *(Maps to build-order step 9; `Coupon` model exists, no admin UI yet.)*

**5.10 Homepage/Content** — banners/carousels; deal grids/category carousels; static pages (About/Contact/Terms/Privacy/Returns). *(Maps to step 9; `Banner`/`StaticPage` models exist, no admin UI yet.)*

**5.11 Reviews Moderation** — view/approve/remove reviews; respond to reviews. *(Maps to step 8.)*

**5.12 Reports & Analytics** — sales by date/category/product; CSV/Excel export; inventory + best/worst-seller reports. *(Maps to step 9.)*

**5.13 Settings/Configuration** — store info (name/logo/contact/currency); tax/VAT incl. global on/off toggle; email/notification templates; connectIPS credentials. *(Maps to step 9; tax toggle logic already works programmatically (`Setting` rows, `getTaxSettings()`), but there's no admin UI to edit `Setting` rows yet.)*

## Upgrade-ready seams (build the seam, not the full feature)

These are intentionally stubbed so they upgrade cleanly later. Do not hardcode around them.

1. **Roles & permissions** — Model `User → Role → Permission` from day one. Ship ONE role ("Super Admin") with all permissions. **Gate every admin action behind a permission check** (e.g. `can(user, "product.edit")`), never a hardcoded `isAdmin` boolean. Adding staff roles later must require no structural change.
2. **CSV product import** — Provide the admin UI entry point and a Route Handler that accepts a CSV upload. Full parsing/column-mapping/validation is **Phase 2** — a clearly-marked stub is fine now.
3. **Tax/VAT** — Configurable rate + a global boolean `tax_enabled` (default ON). When OFF, the VAT line disappears everywhere (cart, checkout, order, invoice). One switch, no rework.
4. **Admin action audit log** — A simple `AdminAuditLog` (actor, action, entity type/id, timestamp, optional diff) written from every admin mutation route. A full searchable/filterable UI can come later; the seam is capturing the data from day one so nothing is retroactively unaudited.

## Out of scope (do not build)

EMI/installment logic or bank-offer banners; multi-vendor; mobile apps; multi-language; live chat; full CSV import; active multi-role staff accounts; purchasable extended-warranty plans; payment methods other than connectIPS; automated shipping (fees/zones/courier/tracking); SEO/marketing.

## connectIPS integration notes (the risky part — read carefully)

connectIPS is **not** a clean REST API like Stripe. It's a 3-step redirect + certificate-signing flow:

1. **Build a signed token** server-side. Construct a comma-separated field string in **exact order** (`MERCHANTID`, `APPID`, `APPNAME`, `TXNID`, `TXNDATE`, `TXNCRNCY`, `TXNAMT`, `REFERENCEID`, `REMARKS`, `PARTICULARS`, `TOKEN=TOKEN`), sign with the merchant private key from `CREDITOR.pfx` using **SHA256withRSA**, base64-encode. Render an auto-submitting HTML form that POSTs to the connectIPS login page.
2. **Customer pays** on connectIPS, then is redirected back to a pre-registered `successURL`/`failureURL` with `TXNID` appended.
3. **Validate server-side** — call the connectIPS validation REST endpoint (Basic auth: appId / app password) with a signed token to CONFIRM the payment. **The redirect alone is NOT proof of payment** — only the validation call is.

Critical rules:
- Field order in the token string must match connectIPS's spec **exactly** or signing fails silently.
- **Always compute the order amount server-side** from the DB — never trust an amount sent from the client.
- The `.pfx` cert and credentials come from the client/NCHL. Store as **secrets/env vars**, never commit. On serverless, load the cert from an env var, not a file path.
- `TXNAMT` is an integer in NPR. `TXNDATE` format is `DD-MM-YYYY`.
- `successURL`/`failureURL` must be registered with the connectIPS integration team before they work.

Signing happens in the **Node runtime** via Node's `crypto.createSign("RSA-SHA256")`.

## Suggested structure

```
app/
  (storefront)/          # customer-facing routes
    page.tsx             # homepage
    category/[slug]/     # listing + faceted filters
    product/[slug]/      # PDP
    cart/  checkout/  account/  orders/
  admin/                 # admin panel (permission-gated)
    dashboard/ products/ orders/ customers/ promotions/ content/ settings/
  api/
    pay/connectips/        # build token + return params (Node runtime)
    pay/connectips/verify/ # validation after redirect (Node runtime)
    ...
lib/
  connectips.ts          # token signing + validation
  auth.ts                # Supabase auth helpers
  permissions.ts         # can(user, permission) — the role gate
  prisma.ts
prisma/
  schema.prisma
```

## Data model (starting point — extend as needed)

Core entities: `User` (+ `Role`, `Permission`, `RolePermission`), `Product`, `ProductVariant`, `Category` (self-referencing for nesting), `Brand`, `SpecAttribute` + `ProductSpec`, `CartItem`, `Order` + `OrderItem`, `DeliveryDetail` (address/contact/instructions, nullable — only when delivery ticked), `Payment` (connectIPS txn id + status), `Review`, `Coupon`, `Banner`, `StaticPage`, `Setting` (incl. `tax_enabled`, tax rate).

`Order.deliveryRequested: boolean` + related `DeliveryDetail` is how the lightweight delivery layer is represented. No fee field needed for now.

## Conventions

- TypeScript strict mode. Prefer Server Components; use Client Components only where interactivity needs them.
- All money handled as integers (paisa-free NPR) to avoid float errors; format for display only.
- Validate all input server-side (zod). Never trust client-sent prices, totals, or permissions.
- Secrets in env vars only. Never log the .pfx, tokens, or customer PII.
- Keep the permission gate (`can()`) in front of every admin mutation from the very first admin route.
- Schema changes go through `prisma migrate dev --name X` (`npm run db:migrate`), not `db push` — the project is baselined on real migration history (`prisma/migrations/0_init`) so it can deploy via `prisma migrate deploy` later. `db push` still works but skips history, so don't use it for real changes.
- Some DB objects (Postgres extensions, trigger functions, triggers — e.g. the full-text search setup in `prisma/migrations/20260619023314_search_triggers`) are invisible to `schema.prisma` and to Prisma's diffing. Always run `prisma migrate dev --create-only --name X` and review the generated SQL before applying, so an auto-generated migration never silently drops one of these because the schema doesn't declare it.
- The `brands_trgm_idx` / `products_trgm_idx` / `products_search_idx` GIN indexes ARE declared in `schema.prisma` (as `@@index(..., type: Gin, map: "...")` on `Brand`/`Product`, using the `postgresqlExtensions` preview feature + `extensions = [pg_trgm]` on the datasource) specifically so Prisma's diff stops wanting to `DROP INDEX` them on every migration. If a future `--create-only` migration ever generates a `DROP INDEX` for one of these three, the schema declaration has drifted from the DB — fix the `@@index` annotation, don't just strip the line.
- **Local Supabase shadow DB**: `prisma migrate dev` needs `SHADOW_DATABASE_URL` set (see `.env.local.example`) pointing at a **persistent** `prisma_shadow` database (`CREATE DATABASE prisma_shadow;` once), not Prisma's default transient one. Supabase's always-connected internal services (PostgREST, Realtime) can block the `DROP DATABASE ... WITH (FORCE)` Prisma issues on a transient shadow DB, hanging the migration on a Postgres advisory lock. If a migration ever hangs on `pg_advisory_lock`, check `SHADOW_DATABASE_URL` is set before resorting to `pg_terminate_backend`.

## Build order (suggested)

1. Project scaffold, Tailwind, Prisma + schema, Supabase connection
2. Auth (Supabase) + the Role/Permission gate with one Super Admin role
3. Catalogue data model + admin product CRUD (incl. specs/variants)
4. Storefront: listing + faceted filters + PDP
5. Cart + checkout (no payment yet)
6. Orders (customer history + admin management + delivery-request view)
7. Admin gaps surfaced by the 5.x user stories: admin action audit log (seam #4), product image upload (Supabase Storage), dashboard implementation + low-stock alerts, customer management (list/detail/block)
8. Reviews (submit + moderate)
9. Promotions, content/banners, reports, settings (tax toggle)
10. CSV import stub, polish, error/edge states, QA
11. connectIPS integration + server-side validation — moved to last: needs real UAT credentials from NCHL to test against, so build everything else first and tackle this once credentials are in hand.

## Open items (confirm with stakeholder before/while building)

- **Wishlist** — in or out for launch? (Daraz/Zapcart show it; currently undecided.)
- Final hosting choice (Vercel vs Node host) — confirm before wiring connectIPS cert handling.

## Decisions log

- **Account-required checkout** (resolved 2026-06-19): customers must register/log in to add to cart and check out — no guest checkout. Matches the schema (`CartItem`/`Order` both require `userId`).
