import { SITE } from '@/shared/const/site.const';

export const Footer = () => {
  return (
    <footer className="border-t border-border px-6 py-10 sm:px-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 text-center">
        <p className="text-sm font-semibold text-foreground">{SITE.name}</p>
        <p className="text-xs text-muted-foreground">{SITE.tagline}</p>
        <p className="text-xs text-muted-foreground">
          {SITE.email} · {SITE.phone}
        </p>
      </div>
    </footer>
  );
};
