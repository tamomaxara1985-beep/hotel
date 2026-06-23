import { PRICING, type Unit } from '@/shared/const/properties.const';

const MS_PER_NIGHT = 1000 * 60 * 60 * 24;

function nightsBetween(checkIn: string, checkOut: string): number {
  const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  return Math.round(diff / MS_PER_NIGHT);
}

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
