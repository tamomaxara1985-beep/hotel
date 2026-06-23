import { notFound } from 'next/navigation';

import { BookPage } from '@/features/booking/components/book-page';
import { getUnitBySlug } from '@/shared/const/properties.const';

export default async function Book({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const unit = getUnitBySlug(slug);
  if (!unit) notFound();
  return <BookPage unit={unit} />;
}
