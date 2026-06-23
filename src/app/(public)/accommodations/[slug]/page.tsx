import { notFound } from 'next/navigation';

import { UnitDetailPage } from '@/features/marketing/components/unit-detail-page';
import { getUnitBySlug } from '@/shared/const/properties.const';

export default async function UnitPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const unit = getUnitBySlug(slug);
  if (!unit) notFound();
  return <UnitDetailPage unit={unit} />;
}
