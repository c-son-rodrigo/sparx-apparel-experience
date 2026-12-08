import { createFileRoute } from "@tanstack/react-router";
import { Editorial, PageHero, Placeholder, pageHead } from "@/components/site/Page";

export const Route = createFileRoute("/sustainability")({ head: () => pageHead("Sustainability", "Our approach to materials, waste and responsible manufacturing."), component: Page });

function Page() {
  return (
    <>
      <PageHero eyebrow="Sustainability" title="Making better, more mindfully." text="Practical steps toward more responsible apparel — shared honestly as we go." image="photo-1470115636492-6d2b56f9146d" />
      <Editorial eyebrow="Materials" title="Thoughtful fabric choices." image="photo-1597484661643-2f5fef640dd1" alt="Raw cotton">
        <p>We help clients consider fibre options, durability and end-of-life when choosing fabrics, so garments are made to be worn for longer.</p>
      </Editorial>
      <Editorial soft flip eyebrow="Waste" title="Less offcut, more garment." image="photo-1606744824163-985d376605aa" alt="Natural fabric texture">
        <p>Careful marker planning and accurate cutting reduce fabric waste before it happens.</p>
      </Editorial>
      <Editorial eyebrow="People" title="Responsibility starts with people." image="photo-1500382017468-9049fed747ef" alt="Sunlit field">
        <p>Safe, respectful workplaces are central to how we operate. Certifications and audits: <Placeholder>[add verified certifications here]</Placeholder></p>
      </Editorial>
    </>
  );
}
