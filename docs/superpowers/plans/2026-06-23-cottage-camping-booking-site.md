# Cottage & Camping Booking Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a warm-rustic marketing + online-booking website for two cottages and one camping ground, with Stripe Checkout payment and an admin-only bookings dashboard, on the existing Next.js 16 feature-based starter.

**Architecture:** Public `(public)` pages present unit data from constants; a booking flow validates dates/availability, creates a `pending` Mongoose booking, and redirects to Stripe Checkout; a Stripe webhook marks the booking `paid`. The admin `(protected)` dashboard lists bookings. Logic lives in feature folders (`schema → repository → service → API route → hook → component`); presentational pieces live in `features/properties` and `features/booking` components.

**Tech Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, Mongoose 9, NextAuth v5, Zod 4, react-hook-form, shadcn/ui, Tailwind v4, Stripe Node SDK, Vitest.

## Global Constraints

- **NO inline styles.** Never use the `style` prop. Tailwind utility classes only.
- **NO arbitrary Tailwind values.** Never `text-[10px]`, `min-h-[400px]`, `[...]` bracket syntax. Use the standard scale only.
- **NO primitive structural HTML in `page.tsx` files.** Headers/footers/cards/layout must be components imported into pages.
- **Footer lives only in** `src/shared/components/layout/footer.tsx`.
- **Feature-based architecture.** Every domain file under `src/features/<feature>/<subfolder>/`. Shared code under `src/shared/<subfolder>/`. Static data in `src/shared/const/<name>.const.ts`. No underscore folders, no one-off helper files outside the structure.
- **Services return `ServiceResult<T>` and never throw.** Repositories call `await mongo.connect()` first.
- **Currency:** USD, single source `PRICING.currency` in `properties.const.ts`.
- **Build must pass with placeholder Stripe keys** (lazy Stripe init).
- Pre-commit hook (husky) runs `lint → build → test`; every commit must pass all three.
- Money stored and computed in whole USD dollars (`amountUsd`); Stripe amounts converted to cents (`* 100`) only at the Stripe boundary.

---

## File Structure

**Create:**
- `src/shared/const/properties.const.ts` — units + PRICING
- `src/shared/const/site.const.ts` — business name/location/contact placeholders
- `src/shared/lib/stripe.ts` — lazy Stripe singleton + checkout helper
- `src/features/properties/components/unit-card.tsx`
- `src/features/properties/components/unit-grid.tsx`
- `src/features/properties/components/unit-detail.tsx`
- `src/features/properties/components/unit-gallery.tsx`
- `src/features/booking/schema/booking.schema.ts`
- `src/features/booking/types/booking.types.ts`
- `src/features/booking/validations/booking.validation.ts` (+ `.spec.ts`)
- `src/features/booking/repository/booking.repository.ts` (+ `.spec.ts`)
- `src/features/booking/service/booking.service.ts` (+ `.spec.ts`)
- `src/features/booking/hooks/use-create-booking.ts`
- `src/features/booking/components/booking-form.tsx`
- `src/features/booking/components/booking-summary.tsx`
- `src/features/booking/components/booking-status-badge.tsx`
- `src/features/booking/components/admin-bookings-table.tsx`
- `src/features/marketing/components/about-page.tsx`
- `src/features/marketing/components/contact-page.tsx`
- `src/app/api/booking/route.ts`
- `src/app/api/booking/webhook/route.ts`
- `src/app/(public)/accommodations/page.tsx`
- `src/app/(public)/accommodations/[slug]/page.tsx`
- `src/app/(public)/book/[slug]/page.tsx`
- `src/app/(public)/booking/success/page.tsx`
- `src/app/(public)/booking/cancel/page.tsx`
- `src/app/(public)/about/page.tsx`
- `src/app/(public)/contact/page.tsx`

**Modify:**
- `.env.example` — Stripe + APP_URL vars
- `src/app/globals.css` — warm-rustic theme tokens
- `src/shared/const/app.const.ts` — business name/description
- `src/shared/const/home.const.ts` — rustic hero + why-us content
- `src/shared/const/navigation.const.ts` — public nav + admin sidebar item
- `src/shared/components/layout/header.tsx` — public nav links
- `src/shared/components/layout/footer.tsx` — rustic footer content
- `src/shared/components/layout/sidebar.tsx` — add Bookings nav (icon map)
- `src/features/marketing/components/home-page.tsx` — rustic landing
- `src/app/(protected)/dashboard/page.tsx` — render bookings table
- `src/app/layout.tsx` — metadata title (if it hardcodes starter name)

---

## Task 1: Install Stripe + add env vars

**Files:**
- Modify: `package.json` (via npm)
- Modify: `.env.example`

- [ ] **Step 1: Install Stripe SDK**

Run: `npm i stripe`
Expected: `stripe` added to dependencies.

- [ ] **Step 2: Append Stripe + app-url vars to `.env.example`**

Append to `.env.example`:

```
# Stripe — https://dashboard.stripe.com/apikeys
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

(The real `.env` already has these keys with placeholder values — leave it.)

- [ ] **Step 3: Verify install**

Run: `npm ls stripe`
Expected: shows installed stripe version, no errors.

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json .env.example
git commit -m "chore: add stripe sdk and payment env vars"
```

---

## Task 2: Warm-rustic theme + site/app constants

**Files:**
- Modify: `src/app/globals.css:51-118` (`:root` and `.dark` token blocks)
- Modify: `src/shared/const/app.const.ts`
- Create: `src/shared/const/site.const.ts`

**Interfaces:**
- Produces: `APP_NAME`, `APP_DESCRIPTION` (strings); `SITE` object with `name, tagline, location, email, phone, addressLines: string[]`.

- [ ] **Step 1: Retune light-mode tokens**

Replace the `:root` block body in `src/app/globals.css` (lines 51-84) with warm-rustic values (keep the same variable names; only change values):

```css
:root {
  --background: oklch(0.98 0.012 95);
  --foreground: oklch(0.27 0.03 50);
  --card: oklch(0.99 0.008 95);
  --card-foreground: oklch(0.27 0.03 50);
  --popover: oklch(0.99 0.008 95);
  --popover-foreground: oklch(0.27 0.03 50);
  --primary: oklch(0.48 0.08 150);
  --primary-foreground: oklch(0.98 0.012 95);
  --secondary: oklch(0.93 0.02 95);
  --secondary-foreground: oklch(0.32 0.04 50);
  --muted: oklch(0.94 0.015 95);
  --muted-foreground: oklch(0.52 0.03 70);
  --accent: oklch(0.9 0.04 130);
  --accent-foreground: oklch(0.3 0.05 150);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.88 0.02 90);
  --input: oklch(0.88 0.02 90);
  --ring: oklch(0.48 0.08 150);
  --chart-1: oklch(0.48 0.08 150);
  --chart-2: oklch(0.6 0.07 130);
  --chart-3: oklch(0.55 0.08 70);
  --chart-4: oklch(0.45 0.06 50);
  --chart-5: oklch(0.4 0.05 40);
  --radius: 0.75rem;
  --sidebar: oklch(0.96 0.015 95);
  --sidebar-foreground: oklch(0.27 0.03 50);
  --sidebar-primary: oklch(0.48 0.08 150);
  --sidebar-primary-foreground: oklch(0.98 0.012 95);
  --sidebar-accent: oklch(0.9 0.04 130);
  --sidebar-accent-foreground: oklch(0.3 0.05 150);
  --sidebar-border: oklch(0.88 0.02 90);
  --sidebar-ring: oklch(0.48 0.08 150);
}
```

- [ ] **Step 2: Retune dark-mode tokens**

Replace the `.dark` block body (lines 86-118) with deep-forest values:

```css
.dark {
  --background: oklch(0.22 0.02 140);
  --foreground: oklch(0.95 0.01 95);
  --card: oklch(0.26 0.025 140);
  --card-foreground: oklch(0.95 0.01 95);
  --popover: oklch(0.26 0.025 140);
  --popover-foreground: oklch(0.95 0.01 95);
  --primary: oklch(0.7 0.1 145);
  --primary-foreground: oklch(0.2 0.03 145);
  --secondary: oklch(0.32 0.03 140);
  --secondary-foreground: oklch(0.95 0.01 95);
  --muted: oklch(0.32 0.03 140);
  --muted-foreground: oklch(0.72 0.03 110);
  --accent: oklch(0.4 0.05 130);
  --accent-foreground: oklch(0.95 0.01 95);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 12%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.7 0.1 145);
  --chart-1: oklch(0.7 0.1 145);
  --chart-2: oklch(0.6 0.07 130);
  --chart-3: oklch(0.55 0.08 70);
  --chart-4: oklch(0.5 0.06 50);
  --chart-5: oklch(0.45 0.05 40);
  --sidebar: oklch(0.26 0.025 140);
  --sidebar-foreground: oklch(0.95 0.01 95);
  --sidebar-primary: oklch(0.7 0.1 145);
  --sidebar-primary-foreground: oklch(0.2 0.03 145);
  --sidebar-accent: oklch(0.4 0.05 130);
  --sidebar-accent-foreground: oklch(0.95 0.01 95);
  --sidebar-border: oklch(1 0 0 / 12%);
  --sidebar-ring: oklch(0.7 0.1 145);
}
```

- [ ] **Step 3: Update app constants**

Replace `src/shared/const/app.const.ts`:

```ts
export const APP_NAME = 'Pine Hollow Retreat';

export const APP_DESCRIPTION =
  'Two cozy cottages and a riverside camping ground. Book your escape into the woods.';
```

- [ ] **Step 4: Create site constants**

Create `src/shared/const/site.const.ts`:

```ts
export type SiteInfo = {
  name: string;
  tagline: string;
  location: string;
  email: string;
  phone: string;
  addressLines: string[];
};

export const SITE: SiteInfo = {
  name: 'Pine Hollow Retreat',
  tagline: 'Cottages & camping in the heart of the forest',
  location: 'Greenwood Valley',
  email: 'stay@pinehollow.example',
  phone: '+1 (555) 014-7788',
  addressLines: ['12 Forest Trail Road', 'Greenwood Valley, GA 30000'],
};
```

- [ ] **Step 5: Verify build**

Run: `npm run build`
Expected: compiles successfully, no type errors.

- [ ] **Step 6: Commit**

```bash
git add src/app/globals.css src/shared/const/app.const.ts src/shared/const/site.const.ts
git commit -m "feat: warm-rustic theme tokens and site constants"
```

---

## Task 3: Property (unit) data constants

**Files:**
- Create: `src/shared/const/properties.const.ts`

**Interfaces:**
- Produces:
  - `type UnitType = 'cottage' | 'camping'`
  - `type Unit = { slug: string; name: string; type: UnitType; blurb: string; description: string; priceUsd: number; maxGuests: number; amenities: string[]; images: string[] }`
  - `UNITS: Unit[]`
  - `getUnitBySlug(slug: string): Unit | undefined`
  - `PRICING: { currency: 'USD'; symbol: '$' }`

- [ ] **Step 1: Create the constants file**

Create `src/shared/const/properties.const.ts`:

```ts
export type UnitType = 'cottage' | 'camping';

export type Unit = {
  slug: string;
  name: string;
  type: UnitType;
  blurb: string;
  description: string;
  priceUsd: number;
  maxGuests: number;
  amenities: string[];
  images: string[];
};

export const PRICING = {
  currency: 'USD',
  symbol: '$',
} as const;

export const UNITS: Unit[] = [
  {
    slug: 'pine-cottage',
    name: 'Pine Cottage',
    type: 'cottage',
    blurb: 'A snug two-bedroom cabin tucked among the pines.',
    description:
      'Wake up to birdsong in this warm timber cottage. Two bedrooms, a wood-burning stove, and a porch overlooking the treeline make it the perfect base for a quiet getaway.',
    priceUsd: 120,
    maxGuests: 4,
    amenities: ['Wi-Fi', 'Wood stove', 'Full kitchen', 'Hot shower', 'Porch', 'Parking'],
    images: ['/units/pine-cottage-1.svg', '/units/pine-cottage-2.svg'],
  },
  {
    slug: 'cedar-cottage',
    name: 'Cedar Cottage',
    type: 'cottage',
    blurb: 'Our largest cottage, with a sunlit deck and valley views.',
    description:
      'Cedar Cottage sleeps five across two bedrooms and a loft. A spacious deck, fire pit, and panoramic valley views make it a favourite for families and small groups.',
    priceUsd: 140,
    maxGuests: 5,
    amenities: ['Wi-Fi', 'Fire pit', 'Full kitchen', 'Hot shower', 'Deck', 'Valley view', 'Parking'],
    images: ['/units/cedar-cottage-1.svg', '/units/cedar-cottage-2.svg'],
  },
  {
    slug: 'riverside-camping',
    name: 'Riverside Camping',
    type: 'camping',
    blurb: 'Bring your tent and pitch up beside the river.',
    description:
      'A generous riverside meadow for tents, with a shared fire ring, fresh-water tap, and clean facilities a short walk away. Fall asleep to the sound of running water.',
    priceUsd: 35,
    maxGuests: 6,
    amenities: ['Fire ring', 'Fresh water', 'Shared restroom', 'River access', 'Parking'],
    images: ['/units/riverside-camping-1.svg', '/units/riverside-camping-2.svg'],
  },
];

export function getUnitBySlug(slug: string): Unit | undefined {
  return UNITS.find((unit) => unit.slug === slug);
}
```

- [ ] **Step 2: Add placeholder images**

Create six simple SVG placeholders so `next/image`/`img` resolves. Create `public/units/pine-cottage-1.svg` (and repeat the same content, changing the label text, for the other five filenames listed in `images` above):

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <rect width="1200" height="800" fill="#3f6b4a"/>
  <rect y="560" width="1200" height="240" fill="#5b8a5f"/>
  <text x="600" y="420" font-family="sans-serif" font-size="56" fill="#f4f1e6" text-anchor="middle">Pine Cottage</text>
</svg>
```

Filenames to create: `pine-cottage-1.svg`, `pine-cottage-2.svg`, `cedar-cottage-1.svg`, `cedar-cottage-2.svg`, `riverside-camping-1.svg`, `riverside-camping-2.svg` (change the `<text>` label to match each).

- [ ] **Step 3: Verify build**

Run: `npm run build`
Expected: compiles successfully.

- [ ] **Step 4: Commit**

```bash
git add src/shared/const/properties.const.ts public/units
git commit -m "feat: cottage and camping unit data with placeholder images"
```

---

## Task 4: Booking validation schema (TDD)

**Files:**
- Create: `src/features/booking/validations/booking.validation.ts`
- Test: `src/features/booking/validations/booking.validation.spec.ts`

**Interfaces:**
- Produces:
  - `CreateBookingSchema` (Zod)
  - `type CreateBookingType = { unitSlug: string; checkIn: string; checkOut: string; guests: number; guestName: string; guestEmail: string }`
  - Refinement: `checkOut` must be strictly after `checkIn`.

- [ ] **Step 1: Write the failing test**

Create `src/features/booking/validations/booking.validation.spec.ts`:

```ts
import { describe, it, expect } from 'vitest';

import { CreateBookingSchema } from './booking.validation';

const valid = {
  unitSlug: 'pine-cottage',
  checkIn: '2026-07-01',
  checkOut: '2026-07-04',
  guests: 2,
  guestName: 'Jane Doe',
  guestEmail: 'jane@example.com',
};

describe('CreateBookingSchema', () => {
  it('accepts a valid booking', () => {
    expect(CreateBookingSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects when checkout is not after checkin', () => {
    const result = CreateBookingSchema.safeParse({ ...valid, checkOut: '2026-07-01' });
    expect(result.success).toBe(false);
  });

  it('rejects guests below 1', () => {
    expect(CreateBookingSchema.safeParse({ ...valid, guests: 0 }).success).toBe(false);
  });

  it('rejects a bad email', () => {
    expect(CreateBookingSchema.safeParse({ ...valid, guestEmail: 'nope' }).success).toBe(false);
  });

  it('rejects a missing unit slug', () => {
    expect(CreateBookingSchema.safeParse({ ...valid, unitSlug: '' }).success).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/booking/validations/booking.validation.spec.ts`
Expected: FAIL — cannot find module `./booking.validation`.

- [ ] **Step 3: Write the schema**

Create `src/features/booking/validations/booking.validation.ts`:

```ts
import { z } from 'zod';

export const CreateBookingSchema = z
  .object({
    unitSlug: z.string().min(1),
    checkIn: z.string().min(1),
    checkOut: z.string().min(1),
    guests: z.number().int().min(1).max(20),
    guestName: z.string().min(2).max(100),
    guestEmail: z.string().email(),
  })
  .refine((data) => new Date(data.checkOut) > new Date(data.checkIn), {
    message: 'Check-out must be after check-in',
    path: ['checkOut'],
  });

export type CreateBookingType = z.infer<typeof CreateBookingSchema>;
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/features/booking/validations/booking.validation.spec.ts`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add src/features/booking/validations
git commit -m "feat: booking validation schema with date refinement"
```

---

## Task 5: Booking schema + domain types

**Files:**
- Create: `src/features/booking/schema/booking.schema.ts`
- Create: `src/features/booking/types/booking.types.ts`

**Interfaces:**
- Produces:
  - `BookingModel` (Mongoose model), `BookingDocument` type
  - `type BookingStatus = 'pending' | 'paid' | 'cancelled'`
  - `type Booking = { id: string; unitSlug: string; checkIn: string; checkOut: string; guests: number; guestName: string; guestEmail: string; amountUsd: number; status: BookingStatus; stripeSessionId?: string; createdAt: string }`

- [ ] **Step 1: Create the Mongoose schema**

Create `src/features/booking/schema/booking.schema.ts` (mirrors `user.schema.ts` style):

```ts
import mongoose, { Schema, InferSchemaType } from 'mongoose';

const BookingSchema = new Schema(
  {
    unitSlug: { type: String, required: true },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: { type: Number, required: true },
    guestName: { type: String, required: true },
    guestEmail: { type: String, required: true },
    amountUsd: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'paid', 'cancelled'],
      default: 'pending',
      required: true,
    },
    stripeSessionId: { type: String, required: false },
  },
  { timestamps: true }
);

export type BookingDocument = InferSchemaType<typeof BookingSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const BookingModel =
  mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
```

- [ ] **Step 2: Create domain types**

Create `src/features/booking/types/booking.types.ts`:

```ts
export type BookingStatus = 'pending' | 'paid' | 'cancelled';

export type Booking = {
  id: string;
  unitSlug: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestName: string;
  guestEmail: string;
  amountUsd: number;
  status: BookingStatus;
  stripeSessionId?: string;
  createdAt: string;
};
```

- [ ] **Step 3: Verify typecheck**

Run: `npm run typecheck`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/features/booking/schema src/features/booking/types
git commit -m "feat: booking mongoose schema and domain types"
```

---

## Task 6: Booking repository (TDD)

**Files:**
- Create: `src/features/booking/repository/booking.repository.ts`
- Test: `src/features/booking/repository/booking.repository.spec.ts`

**Interfaces:**
- Consumes: `BookingModel`, `BookingDocument` (Task 5); `mongo` (shared).
- Produces `bookingRepository` with:
  - `create(data: Omit<BookingDocument, '_id' | 'createdAt' | 'updatedAt'>): Promise<string>`
  - `findById(id: string): Promise<BookingDocument | null>`
  - `findAll(status?: string): Promise<BookingDocument[]>`
  - `updateStatus(id: string, status: string, stripeSessionId?: string): Promise<boolean>`
  - `updateStatusBySession(stripeSessionId: string, status: string): Promise<boolean>`
  - `findOverlapping(unitSlug: string, checkIn: Date, checkOut: Date): Promise<BookingDocument[]>` — returns active (`pending`/`paid`) bookings overlapping `[checkIn, checkOut)`.

- [ ] **Step 1: Write the failing test**

Create `src/features/booking/repository/booking.repository.spec.ts` (mirrors `user.repository.spec.ts`):

```ts
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/shared/lib/mongo', () => ({
  mongo: { connect: vi.fn() },
}));

vi.mock('@/features/booking/schema/booking.schema', () => ({
  BookingModel: {
    create: vi.fn(),
    findById: vi.fn(),
    find: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    updateOne: vi.fn(),
  },
}));

import { BookingModel } from '@/features/booking/schema/booking.schema';
import { mongo } from '@/shared/lib/mongo';

import { bookingRepository } from './booking.repository';

const mockMongo = vi.mocked(mongo);
const mockModel = vi.mocked(BookingModel);

function makeLeanQuery<T>(result: T) {
  return { lean: () => ({ exec: () => Promise.resolve(result) }) };
}

describe('bookingRepository', () => {
  beforeEach(() => vi.clearAllMocks());

  it('create connects and returns id string', async () => {
    (mockModel.create as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      _id: { toString: () => 'abc123' },
    });
    const id = await bookingRepository.create({
      unitSlug: 'pine-cottage',
      checkIn: new Date('2026-07-01'),
      checkOut: new Date('2026-07-04'),
      guests: 2,
      guestName: 'Jane',
      guestEmail: 'jane@example.com',
      amountUsd: 360,
      status: 'pending',
    } as never);
    expect(mockMongo.connect).toHaveBeenCalled();
    expect(id).toBe('abc123');
  });

  it('findOverlapping queries active bookings that overlap the range', async () => {
    (mockModel.find as ReturnType<typeof vi.fn>).mockReturnValueOnce(makeLeanQuery([]));
    await bookingRepository.findOverlapping(
      'pine-cottage',
      new Date('2026-07-01'),
      new Date('2026-07-04')
    );
    expect(mockMongo.connect).toHaveBeenCalled();
    const query = (mockModel.find as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(query.unitSlug).toBe('pine-cottage');
    expect(query.status).toEqual({ $in: ['pending', 'paid'] });
    expect(query.checkIn).toEqual({ $lt: new Date('2026-07-04') });
    expect(query.checkOut).toEqual({ $gt: new Date('2026-07-01') });
  });

  it('updateStatusBySession updates the matching booking', async () => {
    (mockModel.updateOne as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ matchedCount: 1 });
    const ok = await bookingRepository.updateStatusBySession('sess_1', 'paid');
    expect(ok).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/booking/repository/booking.repository.spec.ts`
Expected: FAIL — cannot find module `./booking.repository`.

- [ ] **Step 3: Write the repository**

Create `src/features/booking/repository/booking.repository.ts`:

```ts
import { BookingDocument, BookingModel } from '@/features/booking/schema/booking.schema';
import { mongo } from '@/shared/lib/mongo';

export const bookingRepository = {
  async create(
    data: Omit<BookingDocument, '_id' | 'createdAt' | 'updatedAt'>
  ): Promise<string> {
    await mongo.connect();
    const doc = await BookingModel.create(data);
    return doc._id.toString();
  },

  async findById(id: string): Promise<BookingDocument | null> {
    await mongo.connect();
    return BookingModel.findById(id).lean<BookingDocument>().exec();
  },

  async findAll(status?: string): Promise<BookingDocument[]> {
    await mongo.connect();
    const filter = status ? { status } : {};
    return BookingModel.find(filter, null, { sort: { createdAt: -1 } })
      .lean<BookingDocument[]>()
      .exec();
  },

  async updateStatus(
    id: string,
    status: string,
    stripeSessionId?: string
  ): Promise<boolean> {
    await mongo.connect();
    const update: Record<string, unknown> = { status };
    if (stripeSessionId) update.stripeSessionId = stripeSessionId;
    const result = await BookingModel.findByIdAndUpdate(id, { $set: update });
    return result !== null;
  },

  async updateStatusBySession(
    stripeSessionId: string,
    status: string
  ): Promise<boolean> {
    await mongo.connect();
    const result = await BookingModel.updateOne(
      { stripeSessionId },
      { $set: { status } }
    );
    return result.matchedCount > 0;
  },

  async findOverlapping(
    unitSlug: string,
    checkIn: Date,
    checkOut: Date
  ): Promise<BookingDocument[]> {
    await mongo.connect();
    return BookingModel.find({
      unitSlug,
      status: { $in: ['pending', 'paid'] },
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    })
      .lean<BookingDocument[]>()
      .exec();
  },
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/features/booking/repository/booking.repository.spec.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add src/features/booking/repository
git commit -m "feat: booking repository with overlap query"
```

---

## Task 7: Stripe library

**Files:**
- Create: `src/shared/lib/stripe.ts`

**Interfaces:**
- Consumes: `Unit` (properties.const), env vars.
- Produces:
  - `getStripe(): Stripe` — lazy singleton; throws a clear error only when called without `STRIPE_SECRET_KEY`.
  - `createCheckoutSession(args: { unit: Unit; bookingId: string; amountUsd: number; nights: number; successUrl: string; cancelUrl: string }): Promise<{ id: string; url: string | null }>`

- [ ] **Step 1: Write the Stripe lib**

Create `src/shared/lib/stripe.ts`:

```ts
import Stripe from 'stripe';

import { PRICING, type Unit } from '@/shared/const/properties.const';

let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe {
  if (stripeInstance) return stripeInstance;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is not configured');
  }
  stripeInstance = new Stripe(key);
  return stripeInstance;
}

export async function createCheckoutSession(args: {
  unit: Unit;
  bookingId: string;
  amountUsd: number;
  nights: number;
  successUrl: string;
  cancelUrl: string;
}): Promise<{ id: string; url: string | null }> {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    success_url: args.successUrl,
    cancel_url: args.cancelUrl,
    client_reference_id: args.bookingId,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: PRICING.currency.toLowerCase(),
          unit_amount: args.amountUsd * 100,
          product_data: {
            name: `${args.unit.name} — ${args.nights} night(s)`,
            description: args.unit.blurb,
          },
        },
      },
    ],
    metadata: { bookingId: args.bookingId },
  });
  return { id: session.id, url: session.url };
}
```

- [ ] **Step 2: Verify build (lazy init must not break build with placeholder keys)**

Run: `npm run build`
Expected: compiles successfully — `getStripe()` is not called at module load.

- [ ] **Step 3: Commit**

```bash
git add src/shared/lib/stripe.ts
git commit -m "feat: lazy stripe singleton and checkout session helper"
```

---

## Task 8: Booking service (TDD)

**Files:**
- Create: `src/features/booking/service/booking.service.ts`
- Test: `src/features/booking/service/booking.service.spec.ts`

**Interfaces:**
- Consumes: `bookingRepository` (Task 6), `getUnitBySlug` (Task 3), `createCheckoutSession` (Task 7), `CreateBookingType` (Task 4), `ServiceResult` (shared), `Booking`/`BookingStatus` (Task 5).
- Produces:
  - `nightsBetween(checkIn: string, checkOut: string): number` (exported pure helper)
  - `createBookingService(input: CreateBookingType, baseUrl: string): Promise<ServiceResult<{ url: string }>>`
  - `listBookingsService(status?: string): Promise<ServiceResult<{ bookings: Booking[] }>>`
  - `confirmBookingBySessionService(stripeSessionId: string): Promise<ServiceResult<{ updated: boolean }>>`
  - `cancelBookingService(id: string): Promise<ServiceResult<{ updated: boolean }>>`

Error codes returned (in `data.error`): `UNIT_NOT_FOUND` (404), `GUESTS_EXCEEDED` (400), `UNAVAILABLE` (409).

- [ ] **Step 1: Write the failing test**

Create `src/features/booking/service/booking.service.spec.ts`:

```ts
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/features/booking/repository/booking.repository', () => ({
  bookingRepository: {
    create: vi.fn(),
    findAll: vi.fn(),
    findOverlapping: vi.fn(),
    updateStatusBySession: vi.fn(),
    updateStatus: vi.fn(),
  },
}));

vi.mock('@/shared/lib/stripe', () => ({
  createCheckoutSession: vi.fn(),
}));

import { bookingRepository } from '@/features/booking/repository/booking.repository';
import { createCheckoutSession } from '@/shared/lib/stripe';

import {
  nightsBetween,
  createBookingService,
} from './booking.service';

const mockRepo = vi.mocked(bookingRepository);
const mockCheckout = vi.mocked(createCheckoutSession);

const input = {
  unitSlug: 'pine-cottage',
  checkIn: '2026-07-01',
  checkOut: '2026-07-04',
  guests: 2,
  guestName: 'Jane Doe',
  guestEmail: 'jane@example.com',
};

describe('nightsBetween', () => {
  it('counts whole nights between dates', () => {
    expect(nightsBetween('2026-07-01', '2026-07-04')).toBe(3);
  });
});

describe('createBookingService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 404 for an unknown unit', async () => {
    const result = await createBookingService({ ...input, unitSlug: 'nope' }, 'http://localhost:3000');
    expect(result.status).toBe(404);
    expect(result.data).toEqual({ error: 'UNIT_NOT_FOUND' });
  });

  it('returns 400 when guests exceed unit max', async () => {
    const result = await createBookingService({ ...input, guests: 10 }, 'http://localhost:3000');
    expect(result.status).toBe(400);
    expect(result.data).toEqual({ error: 'GUESTS_EXCEEDED' });
  });

  it('returns 409 when dates overlap an existing booking', async () => {
    mockRepo.findOverlapping.mockResolvedValueOnce([{ _id: 'x' }] as never);
    const result = await createBookingService(input, 'http://localhost:3000');
    expect(result.status).toBe(409);
    expect(result.data).toEqual({ error: 'UNAVAILABLE' });
  });

  it('creates a pending booking and returns the stripe url', async () => {
    mockRepo.findOverlapping.mockResolvedValueOnce([]);
    mockRepo.create.mockResolvedValueOnce('booking1');
    mockCheckout.mockResolvedValueOnce({ id: 'sess_1', url: 'https://stripe.test/pay' });
    mockRepo.updateStatus.mockResolvedValueOnce(true);

    const result = await createBookingService(input, 'http://localhost:3000');

    expect(mockRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ unitSlug: 'pine-cottage', amountUsd: 360, status: 'pending' })
    );
    expect(result.status).toBe(200);
    expect(result.data).toEqual({ url: 'https://stripe.test/pay' });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/booking/service/booking.service.spec.ts`
Expected: FAIL — cannot find module `./booking.service`.

- [ ] **Step 3: Write the service**

Create `src/features/booking/service/booking.service.ts`:

```ts
import { bookingRepository } from '@/features/booking/repository/booking.repository';
import { CreateBookingType } from '@/features/booking/validations/booking.validation';
import { Booking } from '@/features/booking/types/booking.types';
import { getUnitBySlug } from '@/shared/const/properties.const';
import { createCheckoutSession } from '@/shared/lib/stripe';
import { ServiceResult } from '@/shared/types/common';

const MS_PER_NIGHT = 1000 * 60 * 60 * 24;

export function nightsBetween(checkIn: string, checkOut: string): number {
  const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  return Math.round(diff / MS_PER_NIGHT);
}

export async function createBookingService(
  input: CreateBookingType,
  baseUrl: string
): Promise<ServiceResult<{ url: string }>> {
  const unit = getUnitBySlug(input.unitSlug);
  if (!unit) return { data: { error: 'UNIT_NOT_FOUND' }, status: 404 };

  if (input.guests > unit.maxGuests) {
    return { data: { error: 'GUESTS_EXCEEDED' }, status: 400 };
  }

  const checkIn = new Date(input.checkIn);
  const checkOut = new Date(input.checkOut);
  const overlapping = await bookingRepository.findOverlapping(
    input.unitSlug,
    checkIn,
    checkOut
  );
  if (overlapping.length > 0) {
    return { data: { error: 'UNAVAILABLE' }, status: 409 };
  }

  const nights = nightsBetween(input.checkIn, input.checkOut);
  const amountUsd = nights * unit.priceUsd;

  const bookingId = await bookingRepository.create({
    unitSlug: input.unitSlug,
    checkIn,
    checkOut,
    guests: input.guests,
    guestName: input.guestName,
    guestEmail: input.guestEmail,
    amountUsd,
    status: 'pending',
  } as never);

  const session = await createCheckoutSession({
    unit,
    bookingId,
    amountUsd,
    nights,
    successUrl: `${baseUrl}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${baseUrl}/booking/cancel`,
  });

  await bookingRepository.updateStatus(bookingId, 'pending', session.id);

  if (!session.url) {
    return { data: { error: 'PAYMENT_INIT_FAILED' }, status: 502 };
  }

  return { data: { url: session.url }, status: 200 };
}

export async function listBookingsService(
  status?: string
): Promise<ServiceResult<{ bookings: Booking[] }>> {
  const docs = await bookingRepository.findAll(status);
  const bookings: Booking[] = docs.map((doc) => ({
    id: doc._id.toString(),
    unitSlug: doc.unitSlug,
    checkIn: new Date(doc.checkIn).toISOString(),
    checkOut: new Date(doc.checkOut).toISOString(),
    guests: doc.guests,
    guestName: doc.guestName,
    guestEmail: doc.guestEmail,
    amountUsd: doc.amountUsd,
    status: doc.status as Booking['status'],
    stripeSessionId: doc.stripeSessionId ?? undefined,
    createdAt: new Date((doc as { createdAt?: Date }).createdAt ?? Date.now()).toISOString(),
  }));
  return { data: { bookings }, status: 200 };
}

export async function confirmBookingBySessionService(
  stripeSessionId: string
): Promise<ServiceResult<{ updated: boolean }>> {
  const updated = await bookingRepository.updateStatusBySession(stripeSessionId, 'paid');
  return { data: { updated }, status: 200 };
}

export async function cancelBookingService(
  id: string
): Promise<ServiceResult<{ updated: boolean }>> {
  const updated = await bookingRepository.updateStatus(id, 'cancelled');
  return { data: { updated }, status: 200 };
}
```

> Note: `Date.now()` is allowed in application/runtime code; it is only forbidden inside Workflow scripts, which this is not.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/features/booking/service/booking.service.spec.ts`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add src/features/booking/service
git commit -m "feat: booking service with availability, pricing, stripe wiring"
```

---

## Task 9: Booking API routes

**Files:**
- Create: `src/app/api/booking/route.ts`
- Create: `src/app/api/booking/webhook/route.ts`

**Interfaces:**
- Consumes: `createBookingService`, `listBookingsService`, `confirmBookingBySessionService` (Task 8); `CreateBookingSchema` (Task 4); `validateBody` (shared); `auth` (shared); `getStripe` (Task 7).

- [ ] **Step 1: Create the POST/GET route**

Create `src/app/api/booking/route.ts` (mirrors `auth/register/route.ts`):

```ts
import { NextRequest, NextResponse } from 'next/server';

import {
  createBookingService,
  listBookingsService,
} from '@/features/booking/service/booking.service';
import { CreateBookingSchema } from '@/features/booking/validations/booking.validation';
import { auth } from '@/shared/lib/auth';
import { validateBody } from '@/shared/middleware/validate-body';

export async function POST(req: NextRequest) {
  try {
    const validated = await validateBody(req, CreateBookingSchema);
    if (validated instanceof NextResponse) return validated;

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? req.nextUrl.origin;
    const { data, status } = await createBookingService(validated.data, baseUrl);
    return NextResponse.json(data, { status });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (role !== 'admin') {
      return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
    }

    const status = req.nextUrl.searchParams.get('status') ?? undefined;
    const { data, status: code } = await listBookingsService(status);
    return NextResponse.json(data, { status: code });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
```

- [ ] **Step 2: Create the Stripe webhook route**

Create `src/app/api/booking/webhook/route.ts`:

```ts
import { NextRequest, NextResponse } from 'next/server';

import { confirmBookingBySessionService } from '@/features/booking/service/booking.service';
import { getStripe } from '@/shared/lib/stripe';

export async function POST(req: NextRequest) {
  const signature = req.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: 'MISSING_SIGNATURE' }, { status: 400 });
  }

  const body = await req.text();

  try {
    const stripe = getStripe();
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as { id: string };
      await confirmBookingBySessionService(session.id);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'WEBHOOK_ERROR' }, { status: 400 });
  }
}
```

- [ ] **Step 3: Verify build**

Run: `npm run build`
Expected: compiles; routes `/api/booking` and `/api/booking/webhook` appear in the route list.

- [ ] **Step 4: Commit**

```bash
git add src/app/api/booking
git commit -m "feat: booking api routes and stripe webhook"
```

---

## Task 10: Properties presentational components

**Files:**
- Create: `src/features/properties/components/unit-card.tsx`
- Create: `src/features/properties/components/unit-grid.tsx`
- Create: `src/features/properties/components/unit-gallery.tsx`
- Create: `src/features/properties/components/unit-detail.tsx`

**Interfaces:**
- Consumes: `Unit`, `PRICING` (Task 3); `Card`, `Button` (shared ui).
- Produces: `UnitCard`, `UnitGrid`, `UnitGallery`, `UnitDetail` React components.

- [ ] **Step 1: Create `unit-card.tsx`**

```tsx
import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader } from '@/shared/components/ui/card';
import { PRICING, type Unit } from '@/shared/const/properties.const';

export const UnitCard = ({ unit }: { unit: Unit }) => {
  return (
    <Card className="overflow-hidden pt-0">
      <div className="relative aspect-video w-full">
        <Image src={unit.images[0]} alt={unit.name} fill className="object-cover" />
      </div>
      <CardHeader>
        <h3 className="text-xl font-bold tracking-tight">{unit.name}</h3>
        <p className="text-sm text-muted-foreground">{unit.blurb}</p>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">
          {PRICING.symbol}
          {unit.priceUsd}
          <span className="text-muted-foreground"> / night</span>
        </span>
        <Button size="sm" asChild>
          <Link href={`/accommodations/${unit.slug}`}>View</Link>
        </Button>
      </CardContent>
    </Card>
  );
};
```

- [ ] **Step 2: Create `unit-grid.tsx`**

```tsx
import { UnitCard } from '@/features/properties/components/unit-card';
import { type Unit } from '@/shared/const/properties.const';

export const UnitGrid = ({ units }: { units: Unit[] }) => {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {units.map((unit) => (
        <UnitCard key={unit.slug} unit={unit} />
      ))}
    </div>
  );
};
```

- [ ] **Step 3: Create `unit-gallery.tsx`**

```tsx
import Image from 'next/image';

import { type Unit } from '@/shared/const/properties.const';

export const UnitGallery = ({ unit }: { unit: Unit }) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {unit.images.map((src, index) => (
        <div key={src} className="relative aspect-video w-full overflow-hidden rounded-lg">
          <Image src={src} alt={`${unit.name} photo ${index + 1}`} fill className="object-cover" />
        </div>
      ))}
    </div>
  );
};
```

- [ ] **Step 4: Create `unit-detail.tsx`**

```tsx
import { Check } from 'lucide-react';
import Link from 'next/link';

import { UnitGallery } from '@/features/properties/components/unit-gallery';
import { Button } from '@/shared/components/ui/button';
import { PRICING, type Unit } from '@/shared/const/properties.const';

export const UnitDetail = ({ unit }: { unit: Unit }) => {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <UnitGallery unit={unit} />

      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">{unit.name}</h1>
        <p className="text-lg text-muted-foreground">{unit.blurb}</p>
      </div>

      <p className="max-w-3xl text-base leading-relaxed text-foreground">{unit.description}</p>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Amenities</h2>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {unit.amenities.map((amenity) => (
            <li key={amenity} className="flex items-center gap-2 text-sm text-muted-foreground">
              <Check className="size-4 text-primary" />
              {amenity}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 p-6">
        <div>
          <p className="text-2xl font-bold">
            {PRICING.symbol}
            {unit.priceUsd}
            <span className="text-base font-normal text-muted-foreground"> / night</span>
          </p>
          <p className="text-sm text-muted-foreground">Sleeps up to {unit.maxGuests} guests</p>
        </div>
        <Button size="lg" asChild>
          <Link href={`/book/${unit.slug}`}>Book now</Link>
        </Button>
      </div>
    </div>
  );
};
```

- [ ] **Step 5: Verify build**

Run: `npm run build`
Expected: compiles successfully.

- [ ] **Step 6: Commit**

```bash
git add src/features/properties/components
git commit -m "feat: property unit card, grid, gallery, detail components"
```

---

## Task 11: Public navigation, header, footer

**Files:**
- Modify: `src/shared/const/navigation.const.ts`
- Modify: `src/shared/components/layout/header.tsx`
- Modify: `src/shared/components/layout/footer.tsx`

**Interfaces:**
- Produces: `PUBLIC_NAV_ITEMS: { href: string; label: string }[]`; updated `SidebarNavItem` icon union to include `'bookings'`.

- [ ] **Step 1: Extend navigation constants**

Replace `src/shared/const/navigation.const.ts`:

```ts
export type SidebarNavItem = {
  href: string;
  label: string;
  icon: 'dashboard' | 'bookings';
};

export const SIDEBAR_NAV_ITEMS: SidebarNavItem[] = [
  { href: '/dashboard', label: 'Bookings', icon: 'bookings' },
];

export type PublicNavItem = {
  href: string;
  label: string;
};

export const PUBLIC_NAV_ITEMS: PublicNavItem[] = [
  { href: '/', label: 'Home' },
  { href: '/accommodations', label: 'Accommodations' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];
```

- [ ] **Step 2: Add public nav links to the header**

In `src/shared/components/layout/header.tsx`, add the import:

```tsx
import { PUBLIC_NAV_ITEMS } from '@/shared/const/navigation.const';
```

Insert this nav block immediately after the logo `</Link>` (before the `<div className="flex items-center gap-2">` actions block):

```tsx
      <nav className="hidden items-center gap-6 md:flex">
        {PUBLIC_NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {item.label}
          </Link>
        ))}
      </nav>
```

- [ ] **Step 3: Update the footer content**

Replace `src/shared/components/layout/footer.tsx`:

```tsx
import { SITE } from '@/shared/const/site.const';

export const Footer = () => {
  return (
    <footer className="border-t border-border px-6 py-10 sm:px-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 text-center">
        <p className="text-sm font-semibold text-foreground">{SITE.name}</p>
        <p className="text-xs text-muted-foreground">{SITE.tagline}</p>
        <p className="text-xs text-muted-foreground">
          {SITE.email} · {SITE.phone}
        </p>
      </div>
    </footer>
  );
};
```

- [ ] **Step 4: Verify build**

Run: `npm run build`
Expected: compiles successfully.

- [ ] **Step 5: Commit**

```bash
git add src/shared/const/navigation.const.ts src/shared/components/layout/header.tsx src/shared/components/layout/footer.tsx
git commit -m "feat: public nav, header links, rustic footer"
```

---

## Task 12: Home, accommodations, about, contact pages

**Files:**
- Modify: `src/shared/const/home.const.ts`
- Modify: `src/features/marketing/components/home-page.tsx`
- Create: `src/features/marketing/components/about-page.tsx`
- Create: `src/features/marketing/components/contact-page.tsx`
- Create: `src/app/(public)/accommodations/page.tsx`
- Create: `src/app/(public)/accommodations/[slug]/page.tsx`
- Create: `src/app/(public)/about/page.tsx`
- Create: `src/app/(public)/contact/page.tsx`

**Interfaces:**
- Consumes: `UNITS`, `getUnitBySlug`, `UnitGrid`, `UnitDetail`, `SITE`, `Header`, `Footer`.
- Produces: `WHY_US: { title: string; description: string }[]`; `AboutPage`, `ContactPage` components; route pages.

- [ ] **Step 1: Replace home constants**

Replace `src/shared/const/home.const.ts`:

```ts
export type WhyUsItem = {
  title: string;
  description: string;
};

export const WHY_US: WhyUsItem[] = [
  {
    title: 'Wild & quiet',
    description: 'Tucked deep in Greenwood Valley, far from traffic and crowds — just forest, river, and sky.',
  },
  {
    title: 'Cosy comfort',
    description: 'Warm timber cottages with wood stoves and full kitchens, or a riverside meadow for your tent.',
  },
  {
    title: 'Simple booking',
    description: 'Pick your dates, pay securely online, and arrive to a stay that is ready and waiting.',
  },
];
```

- [ ] **Step 2: Rebuild the home page**

Replace `src/features/marketing/components/home-page.tsx`:

```tsx
import Link from 'next/link';

import { UnitGrid } from '@/features/properties/components/unit-grid';
import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader } from '@/shared/components/ui/card';
import { SITE } from '@/shared/const/site.const';
import { WHY_US } from '@/shared/const/home.const';
import { UNITS } from '@/shared/const/properties.const';

export const HomePage = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />

      <main className="flex flex-1 flex-col">
        <section className="flex flex-col items-center px-6 pb-20 pt-20 text-center sm:px-10">
          <span className="mb-6 inline-flex items-center rounded-full border border-border bg-muted/40 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {SITE.location}
          </span>
          <h1 className="mx-auto max-w-3xl text-5xl font-black leading-tight tracking-tight sm:text-6xl">
            {SITE.tagline}
          </h1>
          <p className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Two hand-built cottages and a riverside camping ground, waiting for your next escape into the woods.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild className="px-8 font-semibold">
              <Link href="/accommodations">Explore stays</Link>
            </Button>
            <Button variant="outline" size="lg" asChild className="px-8">
              <Link href="/contact">Contact us</Link>
            </Button>
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-6 pb-20 sm:px-10" aria-label="Why us">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {WHY_US.map((item) => (
              <Card key={item.title}>
                <CardHeader>
                  <h3 className="text-lg font-bold tracking-tight">{item.title}</h3>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-6 pb-24 sm:px-10" aria-label="Featured stays">
          <h2 className="mb-8 text-2xl font-bold tracking-tight">Our stays</h2>
          <UnitGrid units={UNITS} />
        </section>
      </main>

      <Footer />
    </div>
  );
};
```

- [ ] **Step 3: Create the accommodations list page**

Create `src/app/(public)/accommodations/page.tsx`:

```tsx
import { UnitGrid } from '@/features/properties/components/unit-grid';
import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { UNITS } from '@/shared/const/properties.const';

export default function AccommodationsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-16 sm:px-10">
        <h1 className="mb-2 text-3xl font-bold tracking-tight">Accommodations</h1>
        <p className="mb-10 text-muted-foreground">Choose your stay in Greenwood Valley.</p>
        <UnitGrid units={UNITS} />
      </main>
      <Footer />
    </div>
  );
}
```

- [ ] **Step 4: Create the unit detail page**

Create `src/app/(public)/accommodations/[slug]/page.tsx`:

```tsx
import { notFound } from 'next/navigation';

import { UnitDetail } from '@/features/properties/components/unit-detail';
import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { getUnitBySlug } from '@/shared/const/properties.const';

export default async function UnitPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const unit = getUnitBySlug(slug);
  if (!unit) notFound();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1 px-6 py-16 sm:px-10">
        <UnitDetail unit={unit} />
      </main>
      <Footer />
    </div>
  );
}
```

- [ ] **Step 5: Create the about component + page**

Create `src/features/marketing/components/about-page.tsx`:

```tsx
import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { SITE } from '@/shared/const/site.const';

export const AboutPage = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-6 py-16 sm:px-10">
        <h1 className="text-3xl font-bold tracking-tight">About {SITE.name}</h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          {SITE.name} is a small family-run retreat in {SITE.location}. What began as a single
          weekend cabin has grown into two warm cottages and a riverside camping meadow, all built
          with care from local timber and stone.
        </p>
        <p className="text-base leading-relaxed text-muted-foreground">
          We keep things simple and quiet: no crowds, no noise — just the forest, the river, and a
          comfortable place to rest. We hope you will feel at home.
        </p>
      </main>
      <Footer />
    </div>
  );
};
```

Create `src/app/(public)/about/page.tsx`:

```tsx
import { AboutPage } from '@/features/marketing/components/about-page';

export default function About() {
  return <AboutPage />;
}
```

- [ ] **Step 6: Create the contact component + page**

Create `src/features/marketing/components/contact-page.tsx`:

```tsx
import { Mail, MapPin, Phone } from 'lucide-react';

import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { SITE } from '@/shared/const/site.const';

export const ContactPage = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-6 py-16 sm:px-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Contact us</h1>
          <p className="mt-2 text-muted-foreground">
            Questions about a stay? Reach out and we will get back to you.
          </p>
        </div>
        <ul className="space-y-4">
          <li className="flex items-center gap-3 text-sm">
            <Mail className="size-5 text-primary" />
            <a href={`mailto:${SITE.email}`} className="underline-offset-4 hover:underline">
              {SITE.email}
            </a>
          </li>
          <li className="flex items-center gap-3 text-sm">
            <Phone className="size-5 text-primary" />
            <span>{SITE.phone}</span>
          </li>
          <li className="flex items-start gap-3 text-sm">
            <MapPin className="size-5 text-primary" />
            <span>
              {SITE.addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </span>
          </li>
        </ul>
      </main>
      <Footer />
    </div>
  );
};
```

Create `src/app/(public)/contact/page.tsx`:

```tsx
import { ContactPage } from '@/features/marketing/components/contact-page';

export default function Contact() {
  return <ContactPage />;
}
```

- [ ] **Step 7: Verify build**

Run: `npm run build`
Expected: compiles; routes `/accommodations`, `/accommodations/[slug]`, `/about`, `/contact` listed.

- [ ] **Step 8: Commit**

```bash
git add src/shared/const/home.const.ts src/features/marketing/components src/app/\(public\)/accommodations src/app/\(public\)/about src/app/\(public\)/contact
git commit -m "feat: rustic home, accommodations, about, contact pages"
```

---

## Task 13: Booking form, summary, hook, and book page

**Files:**
- Create: `src/features/booking/components/booking-summary.tsx`
- Create: `src/features/booking/hooks/use-create-booking.ts`
- Create: `src/features/booking/components/booking-form.tsx`
- Create: `src/app/(public)/book/[slug]/page.tsx`
- Create: `src/app/(public)/booking/success/page.tsx`
- Create: `src/app/(public)/booking/cancel/page.tsx`

**Interfaces:**
- Consumes: `nightsBetween` (Task 8), `CreateBookingSchema`/`CreateBookingType` (Task 4), `getUnitBySlug`/`Unit`/`PRICING` (Task 3), `http` (shared), `Form`/`Input`/`Button`/`Card` (shared ui).
- Produces: `BookingSummary`, `useCreateBooking`, `BookingForm` components; book/success/cancel pages.

- [ ] **Step 1: Create the booking summary component**

`src/features/booking/components/booking-summary.tsx`:

```tsx
import { nightsBetween } from '@/features/booking/service/booking.service';
import { PRICING, type Unit } from '@/shared/const/properties.const';

export const BookingSummary = ({
  unit,
  checkIn,
  checkOut,
}: {
  unit: Unit;
  checkIn: string;
  checkOut: string;
}) => {
  const nights = checkIn && checkOut ? Math.max(0, nightsBetween(checkIn, checkOut)) : 0;
  const total = nights * unit.priceUsd;

  return (
    <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-4 text-sm">
      <div className="flex justify-between">
        <span className="text-muted-foreground">
          {PRICING.symbol}
          {unit.priceUsd} × {nights} night(s)
        </span>
        <span className="font-medium">
          {PRICING.symbol}
          {total}
        </span>
      </div>
      <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
        <span>Total</span>
        <span>
          {PRICING.symbol}
          {total}
        </span>
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Create the booking hook**

`src/features/booking/hooks/use-create-booking.ts`:

```ts
'use client';
import { useState } from 'react';

import { CreateBookingType } from '@/features/booking/validations/booking.validation';
import { http } from '@/shared/lib/http';

export const useCreateBooking = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createBooking = async (data: CreateBookingType) => {
    setLoading(true);
    setError(null);
    try {
      const res = await http.post<{ url: string }>('/booking', data);
      window.location.href = res.url;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Booking failed';
      setError(
        message === 'UNAVAILABLE'
          ? 'Those dates are not available. Please choose different dates.'
          : message === 'GUESTS_EXCEEDED'
            ? 'Too many guests for this stay.'
            : 'Could not start your booking. Please try again.'
      );
      setLoading(false);
    }
  };

  return { createBooking, loading, error };
};
```

- [ ] **Step 3: Create the booking form**

`src/features/booking/components/booking-form.tsx`:

```tsx
'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { BookingSummary } from '@/features/booking/components/booking-summary';
import { useCreateBooking } from '@/features/booking/hooks/use-create-booking';
import {
  CreateBookingSchema,
  CreateBookingType,
} from '@/features/booking/validations/booking.validation';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';
import { type Unit } from '@/shared/const/properties.const';

export const BookingForm = ({ unit }: { unit: Unit }) => {
  const { createBooking, loading, error } = useCreateBooking();

  const form = useForm<CreateBookingType>({
    resolver: zodResolver(CreateBookingSchema),
    defaultValues: {
      unitSlug: unit.slug,
      checkIn: '',
      checkOut: '',
      guests: 1,
      guestName: '',
      guestEmail: '',
    },
  });

  const checkIn = form.watch('checkIn');
  const checkOut = form.watch('checkOut');

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Book {unit.name}</CardTitle>
        <CardDescription>Sleeps up to {unit.maxGuests} guests</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(createBooking)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="checkIn"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Check-in</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="checkOut"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Check-out</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="guests"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Guests</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      max={unit.maxGuests}
                      {...field}
                      onChange={(event) => field.onChange(Number(event.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="guestName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full name</FormLabel>
                  <FormControl>
                    <Input placeholder="Jane Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="guestEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="you@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <BookingSummary unit={unit} checkIn={checkIn} checkOut={checkOut} />

            {error && <p className="text-sm font-medium text-destructive">{error}</p>}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Redirecting to payment…' : 'Continue to payment'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
```

- [ ] **Step 4: Create the book page**

`src/app/(public)/book/[slug]/page.tsx`:

```tsx
import { notFound } from 'next/navigation';

import { BookingForm } from '@/features/booking/components/booking-form';
import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { getUnitBySlug } from '@/shared/const/properties.const';

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const unit = getUnitBySlug(slug);
  if (!unit) notFound();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex flex-1 items-start justify-center px-6 py-16 sm:px-10">
        <BookingForm unit={unit} />
      </main>
      <Footer />
    </div>
  );
}
```

- [ ] **Step 5: Create success + cancel pages**

`src/app/(public)/booking/success/page.tsx`:

```tsx
import Link from 'next/link';

import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { Button } from '@/shared/components/ui/button';

export default function BookingSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center sm:px-10">
        <h1 className="text-3xl font-bold tracking-tight">Booking confirmed</h1>
        <p className="max-w-md text-muted-foreground">
          Thank you! Your payment was received and your stay is booked. A confirmation will follow by email.
        </p>
        <Button asChild>
          <Link href="/">Back to home</Link>
        </Button>
      </main>
      <Footer />
    </div>
  );
}
```

`src/app/(public)/booking/cancel/page.tsx`:

```tsx
import Link from 'next/link';

import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { Button } from '@/shared/components/ui/button';

export default function BookingCancelPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center sm:px-10">
        <h1 className="text-3xl font-bold tracking-tight">Payment cancelled</h1>
        <p className="max-w-md text-muted-foreground">
          No charge was made. You can pick your dates and try again whenever you are ready.
        </p>
        <Button asChild>
          <Link href="/accommodations">Back to stays</Link>
        </Button>
      </main>
      <Footer />
    </div>
  );
}
```

- [ ] **Step 6: Verify build**

Run: `npm run build`
Expected: compiles; routes `/book/[slug]`, `/booking/success`, `/booking/cancel` listed.

- [ ] **Step 7: Commit**

```bash
git add src/features/booking/components src/features/booking/hooks src/app/\(public\)/book src/app/\(public\)/booking
git commit -m "feat: booking form, summary, hook, book/success/cancel pages"
```

---

## Task 14: Admin bookings dashboard

**Files:**
- Create: `src/features/booking/components/booking-status-badge.tsx`
- Create: `src/features/booking/components/admin-bookings-table.tsx`
- Modify: `src/shared/components/layout/sidebar.tsx`
- Modify: `src/app/(protected)/dashboard/page.tsx`

**Interfaces:**
- Consumes: `listBookingsService` (Task 8), `Booking`/`BookingStatus` (Task 5), `getUnitBySlug`/`PRICING` (Task 3), `SIDEBAR_NAV_ITEMS` (Task 11).
- Produces: `BookingStatusBadge`, `AdminBookingsTable` components.

- [ ] **Step 1: Check the sidebar icon map**

Read `src/shared/components/layout/sidebar.tsx`. It maps `SidebarNavItem.icon` to a Lucide icon (same pattern as `dashboard-overview.tsx`). Add a `bookings` entry to that icon map using the `CalendarCheck` icon from `lucide-react`, and import `CalendarCheck`. (If the file maps only `dashboard`, extend the record to include `bookings: CalendarCheck`.)

- [ ] **Step 2: Create the status badge**

`src/features/booking/components/booking-status-badge.tsx`:

```tsx
import { type BookingStatus } from '@/features/booking/types/booking.types';
import { cn } from '@/shared/lib/utils';

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: 'bg-muted text-muted-foreground',
  paid: 'bg-primary/15 text-primary',
  cancelled: 'bg-destructive/15 text-destructive',
};

export const BookingStatusBadge = ({ status }: { status: BookingStatus }) => {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold capitalize',
        STATUS_STYLES[status]
      )}
    >
      {status}
    </span>
  );
};
```

- [ ] **Step 3: Create the admin bookings table**

`src/features/booking/components/admin-bookings-table.tsx`:

```tsx
import { BookingStatusBadge } from '@/features/booking/components/booking-status-badge';
import { type Booking } from '@/features/booking/types/booking.types';
import { Card, CardContent } from '@/shared/components/ui/card';
import { getUnitBySlug, PRICING } from '@/shared/const/properties.const';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString();

export const AdminBookingsTable = ({ bookings }: { bookings: Booking[] }) => {
  if (bookings.length === 0) {
    return <p className="text-sm text-muted-foreground">No bookings yet.</p>;
  }

  return (
    <Card>
      <CardContent className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="p-4 font-medium">Unit</th>
              <th className="p-4 font-medium">Guest</th>
              <th className="p-4 font-medium">Dates</th>
              <th className="p-4 font-medium">Guests</th>
              <th className="p-4 font-medium">Total</th>
              <th className="p-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id} className="border-b border-border last:border-0">
                <td className="p-4 font-medium">
                  {getUnitBySlug(booking.unitSlug)?.name ?? booking.unitSlug}
                </td>
                <td className="p-4">
                  <span className="block">{booking.guestName}</span>
                  <span className="block text-xs text-muted-foreground">{booking.guestEmail}</span>
                </td>
                <td className="p-4 text-muted-foreground">
                  {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)}
                </td>
                <td className="p-4">{booking.guests}</td>
                <td className="p-4">
                  {PRICING.symbol}
                  {booking.amountUsd}
                </td>
                <td className="p-4">
                  <BookingStatusBadge status={booking.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
};
```

- [ ] **Step 4: Render bookings in the dashboard page**

Replace `src/app/(protected)/dashboard/page.tsx`:

```tsx
import { AdminBookingsTable } from '@/features/booking/components/admin-bookings-table';
import { listBookingsService } from '@/features/booking/service/booking.service';

export default async function DashboardPage() {
  const { data } = await listBookingsService();
  const bookings = 'bookings' in data ? data.bookings : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Bookings</h1>
        <p className="mt-1 text-muted-foreground">All reservations across your cottages and camping ground.</p>
      </div>
      <AdminBookingsTable bookings={bookings} />
    </div>
  );
}
```

- [ ] **Step 5: Verify build + full test run**

Run: `npm run build && npm run test:run`
Expected: build compiles; all tests pass (existing 63 + new validation/repository/service specs).

- [ ] **Step 6: Commit**

```bash
git add src/features/booking/components src/shared/components/layout/sidebar.tsx "src/app/(protected)/dashboard/page.tsx"
git commit -m "feat: admin bookings dashboard table"
```

---

## Task 15: Final verification + admin setup docs

**Files:**
- Modify: `src/app/layout.tsx` (only if it hardcodes the old starter title in metadata)
- Create: none (documentation step)

- [ ] **Step 1: Update root metadata if needed**

Read `src/app/layout.tsx`. If `metadata.title`/`description` reference the starter, set them to use `APP_NAME`/`APP_DESCRIPTION` from `app.const.ts`.

- [ ] **Step 2: Run the full pre-commit gate manually**

Run: `npm run lint && npm run build && npm run test:run`
Expected: all three pass.

- [ ] **Step 3: Manual smoke test (local)**

Run: `npm run dev`, then:
1. Visit `/` — rustic landing, three units shown.
2. Visit `/accommodations/pine-cottage` — detail + "Book now".
3. Visit `/book/pine-cottage`, pick valid dates → submit. With placeholder Stripe keys this returns an error at the Stripe step — that is expected until real keys are added. With real test keys, you reach Stripe Checkout.
4. Create an admin: sign up at `/sign-up`, then in MongoDB Atlas set that user's `role` to `admin`. Sign in, visit `/dashboard` — bookings table renders.

Document this in the commit message; no code change required if all pass.

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "chore: finalize cottage & camping booking site"
```

---

## Self-Review

**Spec coverage:**
- Booking + payment → Tasks 7, 8, 9, 13 ✓
- Stripe Checkout + webhook → Tasks 7, 9 ✓
- Admin only → existing protected layout role gate + Task 9 GET role check + Task 14 ✓
- Placeholder content → Tasks 2, 3 ✓
- Warm rustic theme → Task 2 ✓
- 3 units → Task 3 ✓
- All public pages (home, accommodations, detail, book, success, cancel, about, contact) → Tasks 12, 13 ✓
- Admin dashboard bookings table → Task 14 ✓
- Availability/overlap logic → Tasks 6, 8 ✓
- Tests (service, repository, validation) → Tasks 4, 6, 8 ✓
- Env additions → Task 1 ✓

**Admin account setup:** No registration of admins in-app (admin-only per spec). Owner registers as a normal user then flips `role` to `admin` in Atlas (Task 15 Step 3). Documented — not a gap.

**Type consistency:** `Booking`/`BookingStatus` defined in Task 5 and consumed identically in Tasks 8/14. `CreateBookingType` from Task 4 used in Tasks 8/13. `nightsBetween`/`createBookingService` signatures match between Task 8 definition and Task 13 consumption. `findOverlapping`/`updateStatus`/`updateStatusBySession` signatures match between Task 6 and Task 8. `PRICING`/`getUnitBySlug`/`Unit` from Task 3 used consistently throughout.

**Placeholder scan:** No TBD/TODO. All steps contain concrete code or exact commands.
