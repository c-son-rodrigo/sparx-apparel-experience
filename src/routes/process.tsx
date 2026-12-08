import { createFileRoute } from "@tanstack/react-router";
import { motion, useScroll } from "framer-motion";
import { useRef } from "react";
import { PageHero, pageHead } from "@/components/site/Page";
import { PillLink } from "@/components/site/PillButton";
import { Reveal, RevealImage } from "@/components/site/motion";
import { img, processSteps } from "@/lib/site";

export const Route = createFileRoute("/process")({ head: () => pageHead("Our Process", "Six clear steps from concept and design to finishing and delivery."), component: Page });

function Page() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start center", "end center"] });
  return (
    <>
      <PageHero eyebrow="Our process" title="Six steps. One clear journey." text="A structured process keeps quality high and timelines predictable." image="photo-1531297484001-80022131f5a1" />
      <section ref={ref} className="container-site relative py-24">
        <div aria-hidden className="absolute bottom-24 left-[calc(1.25rem+19px)] top-24 w-px bg-border md:left-1/2"><motion.div className="h-full w-full origin-top bg-primary" style={{ scaleY: scrollYProgress }} /></div>
        <div className="space-y-20">
          {processSteps.map((s, i) => (
            <div key={s.n} className="relative grid gap-8 pl-14 md:grid-cols-2 md:pl-0">
              <span className="absolute left-0 top-0 z-10 grid h-10 w-10 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground md:left-1/2 md:-translate-x-1/2">{s.n}</span>
              <div className={i % 2 ? "md:order-2 md:pl-16" : "md:pr-16 md:text-right"}>
                <Reveal><h2 className="text-3xl font-bold md:text-4xl">{s.title}</h2><p className="mt-4 text-lg text-muted-foreground">{s.desc}</p></Reveal>
              </div>
              <div className={i % 2 ? "md:pr-16" : "md:pl-16"}><RevealImage src={img(s.img, 1200)} alt={s.title} className="aspect-[4/3] rounded-[var(--radius-card)]" /></div>
            </div>
          ))}
        </div>
      </section>
      <section className="container-site pb-10 text-center"><PillLink to="/quote">Start a Project</PillLink></section>
    </>
  );
}
