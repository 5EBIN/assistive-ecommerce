# Electronics E-Commerce Store (Nepal)

A single-merchant electronics storefront and admin panel for the Nepal market (NPR), built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma + PostgreSQL (Supabase), Supabase Auth/Storage, and connectIPS payments.

See [CLAUDE.md](CLAUDE.md) for the full project context, scope, and conventions.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.local.example` to `.env.local` and fill in the Supabase / database / connectIPS values first.

### Database

```bash
npm run db:migrate     # prisma migrate dev
```

Schema changes go through migrations, not `db push`.

## Coming soon

- **Built-in chat integration** — an assistant embedded in the app that understands both the admin and customer sides: it knows the catalogue, orders, and store settings, is aware of every page route so it can navigate you straight there, and can walk a customer all the way through buying a product.

## Deploy

Targets a Node runtime (Vercel Node, not Edge) — connectIPS signing requires Node's `crypto` and the merchant `.pfx` certificate.
