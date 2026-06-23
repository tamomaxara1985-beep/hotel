import Link from 'next/link';

import { UnitGrid } from '@/features/properties/components/unit-grid';
import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader } from '@/shared/components/ui/card';
import { WHY_US } from '@/shared/const/home.const';
import { UNITS } from '@/shared/const/properties.const';
import { SITE } from '@/shared/const/site.const';
import { cn } from '@/shared/lib/utils';

export const HomePage = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />

      <main className="flex flex-1 flex-col">
        <section className="flex flex-col items-center px-6 pb-20 pt-20 text-center sm:px-10">
          <span
            className={cn(
              'mb-6 inline-flex items-center rounded-full border border-border',
              'bg-muted/40 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-muted-foreground',
            )}
          >
            {SITE.location}
          </span>
          <h1 className="mx-auto max-w-3xl text-5xl font-black leading-tight tracking-tight sm:text-6xl">
            {SITE.tagline}
          </h1>
          <p className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Two hand-built cottages and a riverside camping ground, waiting for your next escape into the woods.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild className="px-8 font-semibold">
              <Link href="/accommodations">Explore stays</Link>
            </Button>
            <Button variant="outline" size="lg" asChild className="px-8">
              <Link href="/contact">Contact us</Link>
            </Button>
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-6 pb-20 sm:px-10" aria-label="Why us">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {WHY_US.map((item) => (
              <Card key={item.title}>
                <CardHeader>
                  <h3 className="text-lg font-bold tracking-tight">{item.title}</h3>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-6 pb-24 sm:px-10" aria-label="Featured stays">
          <h2 className="mb-8 text-2xl font-bold tracking-tight">Our stays</h2>
          <UnitGrid units={UNITS} />
        </section>
      </main>

      <Footer />
    </div>
  );
};
