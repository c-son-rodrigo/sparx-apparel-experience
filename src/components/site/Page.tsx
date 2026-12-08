import type { ReactNode } from "react";
import { Reveal, RevealImage, SplitHeading } from "./motion";
import { img, srcSet } from "@/lib/site";
import { cn } from "@/lib/utils";

export function PageHero({ eyebrow, title, text, image, children }: { eyebrow: string; title: string; text: string; image: string; children?: ReactNode }) {
  return (
    <section className="container-site pt-28 md:pt-32">
      <div className="relative overflow-hidden rounded-[var(--radius-panel)] bg-navy text-navy-foreground">
        <img src={img(image, 2200)} srcSet={srcSet(image)} sizes="100vw" alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-navy/85 via-navy/40 to-navy/20" />
        <div className="relative flex min-h-[520px] flex-col justify-end p-6 md:min-h-[600px] md:p-14">
          <p className="mb-5 inline-flex w-fit items-center gap-2 rounded-full glass-dark px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em]"><span className="h-1.5 w-1.5 rounded-full bg-primary" />{eyebrow}</p>
          <SplitHeading as="h1" text={title} className="max-w-4xl text-4xl font-bold md:text-6xl lg:text-7xl" />
          <Reveal delay={0.2}><p className="mt-5 max-w-2xl text-lg text-navy-foreground/85">{text}</p></Reveal>
          {children && <Reveal delay={0.3} className="mt-8 flex flex-wrap gap-3">{children}</Reveal>}
        </div>
      </div>
    </section>
  );
}

export function Editorial({ id, eyebrow, title, children, image, alt, flip, soft }: { id?: string; eyebrow: string; title: string; children: ReactNode; image: string; alt: string; flip?: boolean; soft?: boolean }) {
  return (
    <section id={id} className={cn("scroll-mt-28 py-20 md:py-28", soft && "bg-soft")}>
      <div className="container-site grid items-center gap-12 lg:grid-cols-12">
        <div className={cn("lg:col-span-6", flip && "lg:order-2")}>
          <RevealImage src={img(image, 1400)} srcSet={srcSet(image)} sizes="(min-width:1024px) 50vw, 100vw" alt={alt} className="aspect-[5/4] rounded-[var(--radius-panel)]" />
        </div>
        <div className={cn("lg:col-span-5", flip ? "lg:order-1" : "lg:col-start-8")}>
          <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground"><span className="h-px w-8 bg-primary" />{eyebrow}</p>
          <SplitHeading text={title} className="text-3xl font-bold md:text-5xl" />
          <Reveal delay={0.1} className="mt-6 space-y-4 text-lg text-muted-foreground">{children}</Reveal>
        </div>
      </div>
    </section>
  );
}

export function Placeholder({ children }: { children: ReactNode }) {
  return <span className="rounded-md border border-dashed border-primary/50 bg-accent px-1.5 text-foreground" title="Editable placeholder — replace with confirmed company information">{children}</span>;
}

export const pageHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} — Sparx Apparels` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — Sparx Apparels` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
