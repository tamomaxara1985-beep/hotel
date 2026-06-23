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
      'Wake up to birdsong in this warm timber cottage. Two bedrooms, a '
      + 'wood-burning stove, and a porch overlooking the treeline make it the '
      + 'perfect base for a quiet getaway.',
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
      'Cedar Cottage sleeps five across two bedrooms and a loft. A spacious '
      + 'deck, fire pit, and panoramic valley views make it a favourite for '
      + 'families and small groups.',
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
      'A generous riverside meadow for tents, with a shared fire ring, '
      + 'fresh-water tap, and clean facilities a short walk away. Fall asleep '
      + 'to the sound of running water.',
    priceUsd: 35,
    maxGuests: 6,
    amenities: ['Fire ring', 'Fresh water', 'Shared restroom', 'River access', 'Parking'],
    images: ['/units/riverside-camping-1.svg', '/units/riverside-camping-2.svg'],
  },
];

export function getUnitBySlug(slug: string): Unit | undefined {
  return UNITS.find((unit) => unit.slug === slug);
}
