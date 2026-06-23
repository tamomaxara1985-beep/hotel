import { Mail, MapPin, Phone } from 'lucide-react';

import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { SITE } from '@/shared/const/site.const';

export const ContactPage = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-6 py-16 sm:px-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Contact us</h1>
          <p className="mt-2 text-muted-foreground">
            Questions about a stay? Reach out and we will get back to you.
          </p>
        </div>
        <ul className="space-y-4">
          <li className="flex items-center gap-3 text-sm">
            <Mail className="size-5 text-primary" />
            <a href={`mailto:${SITE.email}`} className="underline-offset-4 hover:underline">
              {SITE.email}
            </a>
          </li>
          <li className="flex items-center gap-3 text-sm">
            <Phone className="size-5 text-primary" />
            <span>{SITE.phone}</span>
          </li>
          <li className="flex items-start gap-3 text-sm">
            <MapPin className="size-5 text-primary" />
            <span>
              {SITE.addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </span>
          </li>
        </ul>
      </main>
      <Footer />
    </div>
  );
};
