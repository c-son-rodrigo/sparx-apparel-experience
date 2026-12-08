import { createFileRoute } from "@tanstack/react-router";
import { Editorial, PageHero, pageHead } from "@/components/site/Page";
import { PillLink } from "@/components/site/PillButton";

export const Route = createFileRoute("/quality")({ head: () => pageHead("Quality Assurance", "How Sparx Apparels inspects fabric, stitching, measurements and finishing."), component: Page });

const q = [
  ["Fabric inspection", "Incoming fabrics are checked for shade, defects, weight and hand-feel before cutting.", "photo-1584184924103-e310d9dc82fc"],
  ["Stitching inspection", "In-line checks on seam strength, stitch density and construction catch issues early.", "photo-1591195853828-11db59a44f6b"],
  ["Measurement checks", "Garments are measured against approved specs and tolerances.", "photo-1595341888016-a392ef81b7de"],
  ["Finishing", "Trimming, pressing and labelling are reviewed before packing.", "photo-1562157873-818bc0726f68"],
  ["Final inspection", "A final audit confirms each order meets the agreed standard.", "photo-1469334031218-e382a71b716b"],
] as const;

function Page() {
  return (
    <>
      <PageHero eyebrow="Quality assurance" title="Quality Is Not an Option. It's Our Standard." text="Checks built into every stage of production — not left until the end." image="photo-1503342217505-b0a15ec3261c" />
      {q.map(([t, d, id], i) => <Editorial key={t} eyebrow={`Stage 0${i + 1}`} title={t} image={id} alt={t} flip={i % 2 === 1} soft={i % 2 === 1}><p>{d}</p></Editorial>)}
      <section className="container-site py-16 text-center"><PillLink to="/quote">Request a Quote</PillLink></section>
    </>
  );
}
