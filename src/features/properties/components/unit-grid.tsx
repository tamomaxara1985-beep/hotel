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
