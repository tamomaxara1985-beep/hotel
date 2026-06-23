import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { SITE } from '@/shared/const/site.const';

export const AboutPage = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-6 py-16 sm:px-10">
        <h1 className="text-3xl font-bold tracking-tight">About {SITE.name}</h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          {SITE.name} is a small family-run retreat in {SITE.location}. What began as a single
          weekend cabin has grown into two warm cottages and a riverside camping meadow, all built
          with care from local timber and stone.
        </p>
        <p className="text-base leading-relaxed text-muted-foreground">
          We keep things simple and quiet: no crowds, no noise — just the forest, the river, and a
          comfortable place to rest. We hope you will feel at home.
        </p>
      </main>
      <Footer />
    </div>
  );
};
