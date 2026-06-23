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
