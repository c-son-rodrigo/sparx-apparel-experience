import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { PageHero, pageHead } from "@/components/site/Page";
import { QuoteModalButton } from "@/components/site/QuoteModal";
import { SplitHeading, ease } from "@/components/site/motion";
import { img } from "@/lib/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/manufacturing")({ head: () => pageHead("Manufacturing", "Inside Sparx production: sourcing, cutting, sewing, finishing, quality and packaging."), component: Page });

const stages = [
  { t: "Apparel production", d: "Production planning that balances quality, capacity and your delivery dates.", id: "photo-1604176354204-9268737828e4" },
  { t: "Fabric sourcing", d: "Materials sourced and tested to match your specification before bulk.", id: "photo-1528459801416-a9e53bbf4e17" },
  { t: "Cutting", d: "Precise marker planning and cutting for accurate, consistent panels.", id: "photo-1620799139834-6b8f844fbe61" },
  { t: "Sewing", d: "Skilled operators and suitable machinery for each construction.", id: "photo-1605518216938-7c31b7b14ad0" },
  { t: "Finishing", d: "Trimming, pressing and detailing that make garments retail-ready.", id: "photo-1489987707025-afc232f7ea0f" },
  { t: "Quality assurance", d: "Inspection at every stage, with measurement and workmanship checks.", id: "photo-1581091226825-a6a2a5aee158" },
  { t: "Packaging", d: "Folding, tagging and packing to your labelling and logistics needs.", id: "photo-1566576912321-d58ddd7a6088" },
  { t: "Custom orders", d: "Flexible programmes for uniforms, merchandise and private label.", id: "photo-1556905055-8f358a7a47b2" },
];

function Page() {
  const [a, setA] = useState(0);
  const s = stages[a] ?? stages[0]!;
  return (
    <>
      <PageHero eyebrow="Manufacturing" title="Precision in Every Stitch." text="Every garment represents our commitment to craftsmanship, consistency, and quality." image="photo-1567401893414-76b7b1e5a7a5"><QuoteModalButton /></PageHero>
      <section className="container-site py-24 md:py-32">
        <SplitHeading text="An interactive look at how we work." className="max-w-2xl text-4xl font-bold md:text-5xl" />
        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <ol className="relative space-y-1 lg:col-span-5" role="tablist" aria-label="Manufacturing stages">
            <span aria-hidden className="absolute bottom-4 left-[19px] top-4 w-px bg-border" />
            {stages.map((st, i) => (
              <li key={st.t}>
                <button role="tab" aria-selected={i === a} onClick={() => setA(i)} onMouseEnter={() => setA(i)} className={cn("relative flex w-full items-center gap-4 rounded-full py-3 pl-1 pr-4 text-left transition", i === a ? "bg-soft" : "hover:bg-soft/60")}>
                  <span className={cn("relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border text-xs font-semibold transition", i === a ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background")}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-lg font-semibold">{st.t}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="relative min-h-[420px] sm:aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)] bg-muted lg:col-span-7" role="tabpanel">
            <AnimatePresence mode="popLayout">
              <motion.img key={s.id} src={img(s.id, 1600)} alt={s.t} className="absolute inset-0 h-full w-full object-cover" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease }} />
            </AnimatePresence>
            <motion.div key={s.t} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="glass-dark absolute inset-x-4 bottom-4 rounded-[var(--radius-card)] p-4 sm:p-6 md:max-w-md">
              <h3 className="text-2xl font-semibold">{s.t}</h3><p className="mt-2 text-navy-foreground/85">{s.d}</p>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
