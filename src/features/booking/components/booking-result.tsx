import Link from 'next/link';

import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { Button } from '@/shared/components/ui/button';

type BookingResultProps = {
  title: string;
  message: string;
  ctaHref: string;
  ctaLabel: string;
};

export const BookingResult = ({ title, message, ctaHref, ctaLabel }: BookingResultProps) => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center sm:px-10">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="max-w-md text-muted-foreground">{message}</p>
        <Button asChild>
          <Link href={ctaHref}>{ctaLabel}</Link>
        </Button>
      </main>
      <Footer />
    </div>
  );
};
