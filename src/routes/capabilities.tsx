import { createFileRoute } from "@tanstack/react-router";
import { Editorial, PageHero, pageHead } from "@/components/site/Page";
import { QuoteModalButton } from "@/components/site/QuoteModal";
import { capabilities } from "@/lib/site";

export const Route = createFileRoute("/capabilities")({ head: () => pageHead("Our Capabilities", "Apparel manufacturing, garment production, fabric selection, cutting, sewing, finishing, quality control and custom solutions."), component: Page });

const details: Record<string, string> = {
  "apparel-manufacturing": "A single partner from development to delivery. We coordinate sampling, approvals and bulk production so you have one point of contact throughout.",
  "garment-production": "Production lines are planned around your styles and volumes, with in-line checkpoints to keep output consistent from the first piece to the last.",
  "fabric-selection": "We help you choose knits and wovens that suit the garment's purpose, hand-feel and budget, and test them before bulk.",
  "cutting-preparation": "Careful marker planning and accurate cutting minimise waste and keep every panel true to pattern.",
  "sewing-stitching": "Skilled operators work with machinery suited to each construction — from flatlock seams on sportswear to clean coverstitch hems.",
  "finishing-packaging": "Thread trimming, pressing, labelling, tagging and packing to your retail or distribution requirements.",
  "quality-control": "Inspection is built into each stage: incoming materials, in-line checks, measurements and final audit.",
  "custom-solutions": "Bespoke programmes for uniforms, merchandise and private label — built around your specification and timeline.",
};

function Page() {
  return (
    <>
      <PageHero eyebrow="Capabilities" title="Capability you can build a brand on." text="Every stage of apparel production, handled by one experienced team." image="photo-1558769132-cb1aea458c5e"><QuoteModalButton /></PageHero>
      {capabilities.map((c, i) => (
        <Editorial key={c.slug} id={c.slug} eyebrow={`0${i + 1}`} title={c.title} image={c.img} alt={c.title} flip={i % 2 === 1} soft={i % 2 === 1}>
          <p>{details[c.slug]}</p>
        </Editorial>
      ))}
      <section className="container-site py-20 text-center"><h2 className="text-3xl font-bold md:text-5xl">Ready to start production?</h2><div className="mt-8 flex justify-center"><QuoteModalButton /></div></section>
    </>
  );
}
