import { UnitDetail } from '@/features/properties/components/unit-detail';
import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { Unit } from '@/shared/const/properties.const';

type UnitDetailPageProps = {
  unit: Unit;
};

export const UnitDetailPage = ({ unit }: UnitDetailPageProps) => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1 px-6 py-16 sm:px-10">
        <UnitDetail unit={unit} />
      </main>
      <Footer />
    </div>
  );
};
