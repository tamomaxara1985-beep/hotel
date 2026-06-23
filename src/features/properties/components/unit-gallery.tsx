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
