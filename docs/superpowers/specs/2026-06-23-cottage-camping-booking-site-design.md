# PRD — Cottage & Camping Booking Site

**Date:** 2026-06-23
**Status:** Approved (design) — pending spec review

## 1. Purpose

Public marketing + online-booking website for a small hospitality business: **two cottages** and **one large camping ground**. Visitors browse the units, pick dates, and pay online via Stripe. The owner logs into a protected admin area to view and manage bookings.

Built on the existing Next.js 16 feature-based starter (NextAuth + MongoDB + Mongoose + shadcn/ui + Zustand + Zod). All architecture rules in `CLAUDE.md` are binding.

## 2. Decisions (locked)

| Topic | Decision |
|-------|----------|
| Primary function | Online booking **with payment** |
| Payment provider | **Stripe Checkout** (hosted redirect) + webhook confirmation |
| Currency | USD (placeholder, single constant — easy swap) |
| Accounts | **Admin only.** Guests book without an account. No guest registration. |
| Branding / content | **Placeholders** (name, location, photos, prices, amenities) in constants — swapped for real data later |
| Visual style | **Warm rustic nature** — earthy greens/browns, wood-cabin feel |

## 3. Bookable units

Three units, defined as placeholder constants in `src/shared/const/properties.const.ts`:

| slug | name | type | nightly price (USD) | max guests |
|------|------|------|--------------------|-----------|
| `pine-cottage` | Pine Cottage | cottage | 120 | 4 |
| `cedar-cottage` | Cedar Cottage | cottage | 140 | 5 |
| `riverside-camping` | Riverside Camping | camping | 35 | 6 |

Each unit record: `slug`, `name`, `type`, `blurb`, `description`, `priceUsd`, `maxGuests`, `amenities: string[]`, `images: string[]` (placeholder paths under `/public`).

## 4. Pages & routes

### Public (`(public)` route group)
- `/` — Home: hero, intro, featured units, "why stay with us", CTA to accommodations
- `/accommodations` — grid of all 3 units
- `/accommodations/[slug]` — unit detail: gallery, amenities, price, "Book now"
- `/book/[slug]` — booking form: check-in/check-out dates, guest count, name, email → creates pending booking, redirects to Stripe Checkout
- `/booking/success` — post-payment return (reads `session_id`)
- `/booking/cancel` — payment cancelled return
- `/about` — story / placeholder copy
- `/contact` — contact info + simple inquiry form (mailto or info display; no DB for v1)

### Admin (`(protected)` route group, admin role)
- `/dashboard` — replace starter overview with **bookings table**: unit, guest name/email, check-in/out, nights, amount, status. Filter by status. Action: cancel a booking.

## 5. Architecture

Follows the starter's strict feature-based layout. **No file outside its designated folder.**

### Feature: `src/features/booking/`
- `schema/booking.schema.ts` — Mongoose `Booking` model
- `types/booking.types.ts` — domain types (`Booking`, `BookingStatus`, `CreateBookingInput`)
- `validations/booking.validation.ts` — Zod `CreateBookingSchema` (dates, guests ≤ unit max, name, email, unit slug)
- `repository/booking.repository.ts` — `mongo.connect()` + Mongoose queries (create, findById, findAll, updateStatus, findOverlapping)
- `service/booking.service.ts` — `ServiceResult<T>`, never throws: availability check (no overlapping `paid`/`pending` booking for same unit + dates), price calc (nights × unit price), creates pending booking, returns Stripe session URL; webhook handler marks `paid`
- `hooks/use-create-booking.ts` — client hook calling `http.post('/booking', ...)`, redirects to returned Stripe URL
- `components/` — `booking-form.tsx`, `booking-summary.tsx`, `admin-bookings-table.tsx`, `booking-status-badge.tsx`

### Feature: `src/features/properties/`
- `components/` — `unit-card.tsx`, `unit-grid.tsx`, `unit-detail.tsx`, `unit-gallery.tsx`
- (Unit data lives in `shared/const`, not here — these are presentational.)

### Booking schema (Mongoose)
```
unitSlug:   String (required)
checkIn:    Date   (required)
checkOut:   Date   (required)
guests:     Number (required)
guestName:  String (required)
guestEmail: String (required)
amountUsd:  Number (required)        // total = nights * unit price
status:     'pending' | 'paid' | 'cancelled'  (default 'pending')
stripeSessionId: String (optional)
timestamps: true
```

### API routes (`src/app/api/`)
- `POST /api/booking` — `validateBody(req, CreateBookingSchema)` → `createBookingService` → `{ url }` (Stripe Checkout URL) or `409` if unavailable
- `POST /api/booking/webhook` — verifies Stripe signature (`STRIPE_WEBHOOK_SECRET`), on `checkout.session.completed` marks booking `paid`. Raw-body route.
- `GET /api/booking` — admin: list bookings (session role check = `admin`), supports `?status=`

### Payments: `src/shared/lib/stripe.ts`
Stripe singleton (lazy, reads `STRIPE_SECRET_KEY`). `createCheckoutSession({ unit, booking, successUrl, cancelUrl })` returns session. Currency from `PRICING` const.

### Env additions (`.env.example` + `.env`)
```
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
NEXT_PUBLIC_APP_URL=http://localhost:3000
```
Build must succeed with placeholder/empty keys (lazy init, guarded). Real keys added by owner later.

## 6. Theme (warm rustic)

Retune `globals.css` design tokens only (no markup-level color hardcoding):
- `--primary` → forest green (e.g. `oklch(~0.45 0.07 150)`)
- `--background` (light) → warm off-white/cream; `--foreground` → deep bark brown
- `--accent` / `--muted` → soft sage / sand
- Dark mode → deep forest/charcoal equivalents
- `--radius` slightly larger for soft, cozy feel

Constraints (from `CLAUDE.md`): **no inline styles, no arbitrary Tailwind values (`[...]`), no primitive structural HTML in page files, footer only in `shared/components/layout/footer.tsx`.** All copy/data in `src/shared/const/*.const.ts`.

## 7. Constants to add/extend (`src/shared/const/`)
- `properties.const.ts` — units (section 3) + `PRICING` (currency = USD)
- `site.const.ts` — business name placeholder, location, tagline, contact email/phone, social
- extend `navigation.const.ts` — public nav (Home, Accommodations, About, Contact) + admin sidebar (Bookings)
- extend `routes.const.ts` — add `/dashboard` already protected; booking routes are public
- replace/extend `home.const.ts` — rustic hero + feature/why-us content

## 8. Availability logic

A unit is unavailable for `[checkIn, checkOut)` if any existing booking for the same `unitSlug` with status `pending` or `paid` overlaps the range. Overlap test: `existing.checkIn < newCheckOut AND existing.checkOut > newCheckIn`. Camping treated as a single bookable resource for v1 (no per-pitch quantity).

## 9. Testing (Vitest, match existing `.spec.ts` patterns)
- `booking.service.spec.ts` — price calc, overlap/availability rejection, guests-over-max rejection, happy path returns pending + url
- `booking.repository.spec.ts` — overlap query shape (mirrors `user.repository.spec.ts` mocking style)
- `booking.validation.spec.ts` — Zod schema edge cases (checkout before checkin, guests > max, bad email)

## 10. Out of scope (v1 / YAGNI)
- Guest accounts / guest-facing "my bookings"
- Per-pitch camping quantity / multiple simultaneous camping parties
- Email confirmations (owner reads dashboard)
- Multi-language / i18n
- Real CMS for content (constants only)
- Refunds flow (owner handles in Stripe dashboard)

## 11. Success criteria
- Visitor can browse units, select valid dates, and reach Stripe Checkout
- Completed payment marks the booking `paid` (via webhook) and shows on `/booking/success`
- Overlapping/invalid bookings rejected before payment
- Admin sees all bookings in `/dashboard`, can cancel
- `npm run lint && npm run build && npm run test` all pass (pre-commit gate)
- Theme reads as warm rustic; zero inline styles / arbitrary Tailwind values
