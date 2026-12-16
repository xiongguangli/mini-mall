# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

Next.js 16 (App Router) + React 19 + TypeScript + Prisma 5 (SQLite, `prisma/dev.db`) + TailwindCSS 4 + Vitest.

> This Next.js version has breaking changes vs. training data — read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code (see `AGENTS.md`).

## Commands

```bash
npm run dev          # dev server
npm run build        # production build
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
npm run test         # vitest run (all tests)
npx vitest run src/components/CartItemRow   # single test file
npm run db:migrate   # prisma migrate dev
npm run db:seed      # seed demo categories/products/accounts (tsx prisma/seed.ts)
npm run db:studio    # Prisma Studio
```

Demo accounts: `admin@example.com` / `admin123` (ADMIN), `user@example.com` / `user123`.
`AUTH_SECRET` env var signs JWTs; dev falls back to a hardcoded default.

## Architecture

- **Server Actions in `src/actions/`** (`auth.ts`, `cart.ts`, `orders.ts`, `admin.ts`) are the only mutation layer — there are no API routes. They return `{ error?: string }` (or `{ success: true }`) for validation failures and call `redirect()` for success/auth flows. Components invoke them via `useTransition` and then `router.refresh()` / `revalidatePath`. Auth failures inside actions that redirect throw `NEXT_REDIRECT`, so catch blocks use a local `BusinessError` class (`src/actions/orders.ts`) instead of catching broadly.
- **Auth** (`src/lib/auth.ts`): self-issued HS256 JWT (`jose`) in httpOnly cookie `mini_mall_token`, bcrypt password hashes. `getCurrentUser()` re-reads the user from DB each call. `requireUser()`/`requireAdmin()` redirect (pages only). No middleware — admin access is checked twice: `src/app/admin/layout.tsx` and `ensureAdmin()` at the top of every admin action.
- **Data model** (`prisma/schema.prisma`): prices are integer cents; `formatPrice` in `src/lib/format.ts` renders them. SQLite has no Prisma enums, so `role` and order `status` are strings with constants in `src/lib/constants.ts` — notably `ORDER_STATUS_FLOW`, the single source of truth for allowed order transitions (also enforced in `updateOrderStatus`).
- **Inventory invariants**: stock is decremented when an order is created (in a `$transaction` that validates stock, snapshots `productName`/`unitPrice` into `OrderItem`, and clears the cart) and restored when a `PENDING` order is cancelled (both user cancel and admin `CANCELLED`). Deleting a product cascades cart items but leaves order item snapshots intact.
- **Components** live in `src/components/<Name>/` as `index.tsx` + `types.ts` + `<Name>.test.tsx`. Component tests mock `@/actions/*` and `next/navigation`, render with Testing Library (jsdom, globals enabled), and are the project's only automated tests.
- **Currency input**: the admin product form takes yuan and `parseProductForm` converts to cents (`Math.round(priceYuan * 100)`).
- Tailwind theme tokens (`bg-surface`, `text-muted`, `border-border-subtle`, `bg-accent`, …) are defined in `src/app/globals.css`; use them instead of raw Tailwind palette colors where possible.
