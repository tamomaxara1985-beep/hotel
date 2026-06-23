import { BookingForm } from '@/features/booking/components/booking-form';
import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { type Unit } from '@/shared/const/properties.const';

export const BookPage = ({ unit }: { unit: Unit }) => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex flex-1 items-start justify-center px-6 py-16 sm:px-10">
        <BookingForm unit={unit} />
      </main>
      <Footer />
    </div>
  );
};
