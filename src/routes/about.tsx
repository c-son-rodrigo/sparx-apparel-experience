import { createFileRoute } from "@tanstack/react-router";
import { Compass, Handshake, Leaf, ShieldCheck } from "lucide-react";
import { Editorial, PageHero, Placeholder, pageHead } from "@/components/site/Page";
import { Reveal, RevealImage } from "@/components/site/motion";
import { PillLink } from "@/components/site/PillButton";
import { img } from "@/lib/site";

export const Route = createFileRoute("/about")({ head: () => pageHead("About Sparx", "The people, philosophy and approach behind Sparx Apparels."), component: About });

const values = [
  { icon: ShieldCheck, t: "Integrity", d: "Honest timelines, transparent costing and clear communication." },
  { icon: Compass, t: "Craftsmanship", d: "Respect for the details that make a garment last." },
  { icon: Handshake, t: "Partnership", d: "We succeed when our clients' collections succeed." },
  { icon: Leaf, t: "Responsibility", d: "Thoughtful use of materials, energy and people's time." },
];

function About() {
  return (
    <>
      <PageHero eyebrow="About Sparx" title="Built on craft. Driven by possibility." text="Sparx Apparels is an apparel manufacturing partner for brands that want quality, consistency and a team that genuinely cares." image="photo-1581092160562-40aa08e78837" />
      <Editorial eyebrow="Introduction" title="Who we are" image="photo-1556761175-b413da4baf72" alt="Team reviewing garment samples">
        <p>We help brands bring garments to life — guiding fabric choices, developing samples and running production with care at every step.</p>
        <p>Founded in <Placeholder>[year]</Placeholder> in <Placeholder>[city, country]</Placeholder>, our team of <Placeholder>[team size]</Placeholder> serves clients across <Placeholder>[markets]</Placeholder>.</p>
      </Editorial>
      <Editorial soft flip eyebrow="Philosophy" title="Every stitch is a promise." image="photo-1617137968427-85924c800a22" alt="Detail of careful hand finishing on a garment">
        <p>We believe good manufacturing is quiet: garments arrive as expected, on time, and feel right. That comes from discipline, skilled people and honest partnership.</p>
      </Editorial>
      <section className="container-site grid gap-5 py-24 md:grid-cols-2">
        {[["Vision", "To be the apparel partner brands trust to turn ideas into exceptional garments."], ["Mission", "To deliver consistent, well-crafted apparel through skilled people, efficient processes and clear communication."]].map(([t, d], i) => (
          <Reveal key={t} delay={i * 0.1} className="rounded-[var(--radius-card)] bg-navy p-10 text-navy-foreground md:p-14">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Our {t}</p>
            <p className="mt-5 font-display text-2xl font-semibold leading-snug md:text-3xl">{d}</p>
          </Reveal>
        ))}
      </section>
      <section className="relative overflow-hidden py-24">
        <img src={img("photo-1519710164239-da123dc03ef4", 2200)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-navy/60" />
        <div className="container-site relative">
          <h2 className="mb-10 text-4xl font-bold text-navy-foreground md:text-5xl">Our values</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.t} delay={i * 0.08} className="glass-dark rounded-[var(--radius-card)] p-7">
                <v.icon className="h-6 w-6 text-primary" aria-hidden />
                <h3 className="mt-6 text-xl font-semibold">{v.t}</h3>
                <p className="mt-2 text-sm text-navy-foreground/80">{v.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <Editorial eyebrow="Our approach" title="Manufacturing with intent." image="photo-1595079676339-1534801ad6cf" alt="Pattern pieces laid out for cutting">
        <p>Planning before cutting, checks during sewing, and inspection before packing. Our process is designed to catch issues early and keep your schedule intact.</p>
      </Editorial>
      <Editorial soft flip eyebrow="Commitment to clients" title="One team, your timeline." image="photo-1552664730-d307ca884978" alt="Client meeting around a table">
        <p>You'll have a dedicated contact, regular updates and a clear view of order progress through our Client Portal.</p>
        <div className="pt-4"><PillLink to="/contact">Talk to our team</PillLink></div>
      </Editorial>
      <section className="container-site grid grid-cols-2 gap-4 py-20 md:grid-cols-4">
        {["photo-1532453288672-3a27e9be9efd", "photo-1604335399105-a0c585fd81a1", "photo-1622445275576-721325763afe", "photo-1520006403909-838d6b92c22e"].map((id, i) => (
          <RevealImage key={id} src={img(id, 800)} alt="Sparx production floor" className={`rounded-[var(--radius-card)] ${i % 2 ? "aspect-[3/4] md:mt-12" : "aspect-[3/4]"}`} />
        ))}
      </section>
    </>
  );
}
