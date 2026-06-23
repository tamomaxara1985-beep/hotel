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
