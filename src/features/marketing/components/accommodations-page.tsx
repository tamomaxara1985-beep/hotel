import { UnitGrid } from '@/features/properties/components/unit-grid';
import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { UNITS } from '@/shared/const/properties.const';

export const AccommodationsPage = () => {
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
};
