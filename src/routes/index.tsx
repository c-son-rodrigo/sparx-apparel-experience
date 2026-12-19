import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionStyle } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PillLink } from "@/components/site/PillButton";
import { Reveal, RevealImage, SplitHeading, ease } from "@/components/site/motion";
import { capabilities, img, processSteps, srcSet } from "@/lib/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sparx Apparels — Crafting Apparel. Creating Possibilities." },
      { name: "description", content: "Apparel manufacturing partner for T-shirts, polos, hoodies, sportswear and custom programmes. Request a quote today." },
      { property: "og:title", content: "Sparx Apparels — Crafting Apparel. Creating Possibilities." },
      { property: "og:description", content: "Driven by craftsmanship, powered by innovation." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const slides = [
  { id: "photo-1441986300917-64674bd600d8", caption: "Finished collections, ready for retail" },
  { id: "photo-1567401893414-76b7b1e5a7a5", caption: "Modern, organised garment production" },
  { id: "photo-1524234107056-1c1f48f64ab8", caption: "Close attention to fabric and stitching" },
  { id: "photo-1445205170230-053b83016050", caption: "Premium apparel, made with care" },
];

function Hero() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => { if (reduce) setPlaying(false); }, [reduce]);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setI((v) => (v + 1) % slides.length), 6500);
    return () => clearTimeout(t);
  }, [i, playing]);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const s = slides[i] ?? slides[0]!;
  return (
    <section ref={ref} className="relative min-h-[880px] sm:min-h-[780px] lg:h-[100svh] lg:min-h-[760px] overflow-hidden bg-navy text-navy-foreground" aria-roledescription="carousel" aria-label="Featured imagery">
      <motion.div className="absolute inset-0" style={{ y }}>
        <AnimatePresence initial={false}>
          <motion.img key={s.id} src={img(s.id, 2200)} srcSet={srcSet(s.id)} sizes="100vw" alt={s.caption} fetchPriority={i === 0 ? "high" : "auto"}
            className="absolute inset-0 h-full w-full object-cover" style={{ animation: reduce ? undefined : "kenburns 9s ease-out forwards" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.4, ease }} />
        </AnimatePresence>
      </motion.div>
      <div className="absolute inset-0 bg-linear-to-b from-navy/55 via-navy/25 to-navy/80" />
      <div className="container-site relative flex min-h-[880px] flex-col justify-end pb-64 pt-32 sm:min-h-[780px] sm:pb-52 lg:h-full lg:min-h-0 lg:pb-48">
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.8, ease }} className="mb-6 inline-flex w-fit items-center gap-2 rounded-full glass-dark px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em]">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />Sparx Apparels
        </motion.p>
        <SplitHeading as="h1" delay={1.2} text="Crafting Apparel. Creating Possibilities." className="max-w-5xl text-[clamp(2.25rem,9vw,3rem)] font-bold sm:text-6xl lg:text-[5.75rem]" />
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.7, duration: 0.8, ease }} className="mt-6 max-w-xl text-lg text-navy-foreground/85">
          Driven by craftsmanship, powered by innovation. Discover how Sparx Apparels transforms ideas into exceptional apparel.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.9, duration: 0.8, ease }} className="mt-9 flex flex-wrap gap-3">
          <PillLink to="/capabilities">Explore Our Capabilities</PillLink>
          <PillLink to="/quote" variant="glass">Start a Project</PillLink>
        </motion.div>
      </div>
      <div className="absolute bottom-6 right-4 left-4 sm:left-auto md:right-10 md:bottom-10">
        <div className="glass-dark w-full rounded-[var(--radius-card)] p-4 sm:w-80">
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 text-sm" aria-live="polite"><span className="text-navy-foreground/60">0{i + 1} / 0{slides.length} · </span>{s.caption}</p>
          </div>
          <div className="mt-3 flex gap-1.5">
            {slides.map((sl, k) => (
              <button key={sl.id} onClick={() => setI(k)} aria-label={`Show slide ${k + 1}`} className="h-1 flex-1 overflow-hidden rounded-full bg-navy-foreground/25">
                {k === i && <motion.span key={`${i}-${playing}`} className="block h-full bg-primary" initial={{ width: playing ? "0%" : "100%" }} animate={{ width: "100%" }} transition={{ duration: playing ? 6.5 : 0, ease: "linear" }} />}
                {k < i && <span className="block h-full w-full bg-navy-foreground/70" />}
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button aria-label="Previous slide" onClick={() => setI((i - 1 + slides.length) % slides.length)} className="grid h-9 w-9 place-items-center rounded-full border border-navy-foreground/20 hover:bg-navy-foreground/10"><ChevronLeft className="h-4 w-4" /></button>
            <button aria-label={playing ? "Pause slideshow" : "Play slideshow"} onClick={() => setPlaying(!playing)} className="grid h-9 w-9 place-items-center rounded-full border border-navy-foreground/20 hover:bg-navy-foreground/10">{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</button>
            <button aria-label="Next slide" onClick={() => setI((i + 1) % slides.length)} className="grid h-9 w-9 place-items-center rounded-full border border-navy-foreground/20 hover:bg-navy-foreground/10"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </div>
      <div aria-hidden className="absolute bottom-10 left-1/2 hidden h-12 w-7 -translate-x-1/2 rounded-full border border-navy-foreground/40 md:block">
        <span className="absolute left-1/2 top-2 h-2 w-0.5 -translate-x-1/2 rounded bg-navy-foreground" style={{ animation: "cue 1.8s ease-in-out infinite" }} />
      </div>
    </section>
  );
}

function Eyebrow({ children, light }: { children: string; light?: boolean }) {
  return <p className={cn("mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em]", light ? "text-navy-foreground/70" : "text-muted-foreground")}><span className="h-px w-8 bg-primary" />{children}</p>;
}

function Intro() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-8%", "8%"]);
  const id = "photo-1612423284934-2850a4ea6b0f";
  return (
    <section className="container-site grid items-center gap-14 py-24 md:py-36 lg:grid-cols-12">
      <div ref={ref} className="relative lg:col-span-7">
        <div className="aspect-[4/5] overflow-hidden rounded-[var(--radius-panel)] bg-muted sm:aspect-[5/4]">
          <motion.img style={{ y, scale: 1.18 }} src={img(id, 1600)} srcSet={srcSet(id)} sizes="(min-width:1024px) 58vw, 100vw" alt="Garment maker working with fabric at a sewing station" loading="lazy" className="h-full w-full object-cover" />
        </div>
        <Reveal delay={0.2} className="glass-light absolute -bottom-6 right-4 max-w-[17rem] rounded-[var(--radius-card)] p-5 md:right-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Our approach</p>
          <p className="mt-2 text-sm font-medium leading-relaxed">Partnership first: clear communication, careful craft and production you can plan around.</p>
        </Reveal>
      </div>
      <div className="lg:col-span-5 lg:pl-6">
        <Eyebrow>Who we are</Eyebrow>
        <SplitHeading text="More Than Manufacturing. We Create Possibilities." className="text-4xl font-bold md:text-5xl" />
        <Reveal delay={0.15}><p className="mt-6 text-lg text-muted-foreground">Sparx Apparels works alongside brands to turn ideas into finished garments — from fabric choices and sampling to production, inspection and delivery. Every stage is handled with the same attention to detail.</p></Reveal>
        <Reveal delay={0.25} className="mt-9"><PillLink to="/about" variant="navy">Discover Our Story</PillLink></Reveal>
      </div>
    </section>
  );
}

function Capabilities() {
  const spans = ["md:col-span-2 md:row-span-2", "", "", "md:col-span-2", "", "", "md:col-span-2", ""];
  return (
    <section className="bg-soft py-24 md:py-36">
      <div className="container-site">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div><Eyebrow>Capabilities</Eyebrow><SplitHeading text="Everything a garment needs, under one roof." className="max-w-2xl text-4xl font-bold md:text-5xl" /></div>
          <PillLink to="/capabilities" variant="outline">All capabilities</PillLink>
        </div>
        <div className="grid auto-rows-[260px] gap-4 md:grid-cols-4">
          {capabilities.map((c, i) => (
            <Reveal key={c.slug} delay={(i % 4) * 0.06} className={spans[i]}>
              <Link to="/capabilities" hash={c.slug} className="group relative block h-full overflow-hidden rounded-[var(--radius-card)] bg-muted transition-[transform,box-shadow] duration-500 ease-[var(--ease-brand)] hover:-translate-y-2 hover:shadow-[var(--shadow-lift)]">
                <img src={img(c.img, 1200)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-[var(--ease-brand)] group-hover:scale-110" />
                <div className="absolute inset-0 bg-linear-to-t from-navy/70 via-navy/5 to-transparent" />
                <div className="glass-dark absolute inset-x-3 bottom-3 rounded-[18px] p-4">
                  <h3 className="text-lg font-semibold tracking-tight">{c.title}</h3>
                  <div className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-500 [@media(hover:hover)]:grid-rows-[0fr] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]">
                    <div className="overflow-hidden"><p className="pt-1 text-sm text-navy-foreground/80">{c.desc}</p><p className="pt-2 text-sm font-semibold text-navy-foreground">Learn More →</p></div>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const mfg = [
  { id: "photo-1598300042247-d088f8ab3a91", alt: "Industrial sewing machine in operation", t: "Industrial sewing machines" },
  { id: "photo-1621184455862-c163dfb30e0f", alt: "Skilled operator guiding fabric", t: "Skilled operators" },
  { id: "photo-1594938298603-c8148c4dae35", alt: "Rolls of fabric prepared for cutting", t: "Fabric preparation" },
  { id: "photo-1600880292203-757bb62b4baf", alt: "Production team at work", t: "Production lines" },
  { id: "photo-1503342217505-b0a15ec3261c", alt: "Close inspection of a finished garment", t: "Inspection" },
  { id: "photo-1523381210434-271e8be1f52b", alt: "Folded finished garments", t: "Finished goods" },
];

function Manufacturing() {
  return (
    <section className="container-site grid gap-12 py-24 md:py-36 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-36">
          <Eyebrow>Manufacturing excellence</Eyebrow>
          <SplitHeading text="Precision in Every Stitch." className="text-4xl font-bold md:text-6xl" />
          <Reveal delay={0.1}><p className="mt-6 max-w-md text-lg text-muted-foreground">Every garment represents our commitment to craftsmanship, consistency, and quality.</p></Reveal>
          <ul className="mt-10 space-y-3">
            {mfg.map((m, i) => <li key={m.t} className="flex items-center gap-4 text-sm font-medium"><span className="font-display text-muted-foreground">0{i + 1}</span>{m.t}</li>)}
          </ul>
          <div className="mt-10"><PillLink to="/manufacturing">Inside our production</PillLink></div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
        {mfg.map((m, i) => (
          <div key={m.id} className={cn("relative", i % 3 === 0 && "sm:col-span-2")}>
            <RevealImage src={img(m.id, 1400)} srcSet={srcSet(m.id)} sizes="(min-width:1024px) 50vw, 100vw" alt={m.alt} className={cn("rounded-[var(--radius-card)]", i % 3 === 0 ? "aspect-[16/10]" : "aspect-[4/5]")} />
            <span className="glass-light absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold">{m.t}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-62%"]);
  const line = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const reduce = useReducedMotion();
  return (
    <section ref={ref} className="relative bg-navy text-navy-foreground lg:h-[300vh]">
      <div className="overflow-hidden py-24 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
        <div className="container-site">
          <Eyebrow light>Our process</Eyebrow>
          <h2 className="max-w-3xl text-4xl font-bold md:text-6xl">From first idea to final delivery.</h2>
          <div className="relative mt-12 hidden h-px bg-navy-foreground/15 lg:block"><motion.div className="absolute inset-0 origin-left bg-primary" style={{ scaleX: line }} /></div>
        </div>
        <motion.div style={{ "--process-x": reduce ? "0%" : x } as MotionStyle} className="process-track mt-10 flex flex-col gap-5 px-5 md:px-10 lg:w-max lg:flex-row lg:pl-[max(2.5rem,calc((100vw-1440px)/2+2.5rem))]">
          {processSteps.map((s) => (
            <article key={s.n} className="relative overflow-hidden rounded-[var(--radius-card)] lg:w-[440px]">
              <img src={img(s.img, 900)} alt="" loading="lazy" className="h-72 w-full object-cover lg:h-[22rem]" />
              <div className="glass-dark absolute inset-x-3 bottom-3 rounded-[18px] p-5">
                <span className="font-display text-sm text-primary">{s.n}</span>
                <h3 className="mt-1 text-xl font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-navy-foreground/80">{s.desc}</p>
              </div>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

const showcase = [
  { name: "T-shirts", desc: "Jersey essentials in any colourway.", id: "photo-1576566588028-4147f3842f27" },
  { name: "Polo shirts", desc: "Piqué and performance polos.", id: "photo-1598033129183-c4f50c736f10" },
  { name: "Hoodies", desc: "Fleece-lined, heavyweight comfort.", id: "photo-1509942774463-acf339cf87d5" },
  { name: "Sweatshirts", desc: "Loopback crews and quarter-zips.", id: "photo-1614975059251-992f11792b9f" },
  { name: "Sportswear", desc: "Technical knits built to move.", id: "photo-1483721310020-03333e577078" },
  { name: "Custom Apparel", desc: "Developed to your specification.", id: "photo-1529374255404-311a2a4f1fd9" },
];

function Products() {
  return (
    <section className="container-site py-24 md:py-36">
      <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div><Eyebrow>Products</Eyebrow><SplitHeading text="Garments made for your brand." className="max-w-2xl text-4xl font-bold md:text-5xl" /></div>
        <PillLink to="/products" variant="outline">View catalogue</PillLink>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {showcase.map((p, i) => (
          <Reveal key={p.name} delay={(i % 3) * 0.08}>
            <div className="group relative overflow-hidden rounded-[var(--radius-card)] bg-muted transition-transform duration-500 hover:-translate-y-1.5">
              <img src={img(p.id, 1000)} alt={p.name} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-[1400ms] ease-[var(--ease-brand)] group-hover:scale-105" />
              <div className="glass-light absolute inset-x-3 bottom-3 translate-y-0 rounded-[18px] p-5 transition-transform duration-500 [@media(hover:hover)]:translate-y-[calc(100%-4.5rem)] group-hover:translate-y-0 group-focus-within:translate-y-0">
                <h3 className="text-xl font-semibold">{p.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
                <Link to="/products" search={{ category: p.name }} className="mt-4 inline-flex rounded-full bg-navy px-4 py-2 text-xs font-semibold text-navy-foreground">View Details</Link>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Quality() {
  const tiles = [
    { t: "Fabric inspection", id: "photo-1584184924103-e310d9dc82fc", c: "md:col-span-2 md:row-span-2" },
    { t: "Stitching inspection", id: "photo-1591195853828-11db59a44f6b", c: "" },
    { t: "Measurement checks", id: "photo-1595341888016-a392ef81b7de", c: "" },
    { t: "Finishing", id: "photo-1562157873-818bc0726f68", c: "" },
    { t: "Final inspection", id: "photo-1469334031218-e382a71b716b", c: "" },
  ];
  return (
    <section className="bg-soft py-24 md:py-36">
      <div className="container-site">
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">Quality assurance</p>
          <SplitHeading text="Quality Is Not an Option. It's Our Standard." className="text-4xl font-bold md:text-5xl" />
        </div>
        <div className="grid auto-rows-[220px] gap-4 md:grid-cols-4">
          {tiles.map((q) => (
            <div key={q.t} className={cn("relative", q.c)}>
              <RevealImage src={img(q.id, 1200)} alt={q.t} className="h-full rounded-[var(--radius-card)]" />
              <span className="glass-dark absolute bottom-3 left-3 rounded-full px-4 py-1.5 text-xs font-semibold">{q.t}</span>
            </div>
          ))}
        </div>
        <div className="mt-12 text-center"><PillLink to="/quality" variant="navy">Our quality approach</PillLink></div>
      </div>
    </section>
  );
}

function Sustainability() {
  return (
    <section className="container-site grid items-center gap-12 py-24 md:py-36 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <Eyebrow>Sustainability</Eyebrow>
        <SplitHeading text="Making better, more mindfully." className="text-4xl font-bold md:text-5xl" />
        <Reveal delay={0.1}><p className="mt-6 text-lg text-muted-foreground">We look for practical ways to reduce waste, use materials thoughtfully and work responsibly with our people and partners — and we're open about where we are on that journey.</p></Reveal>
        <Reveal delay={0.2} className="mt-9"><PillLink to="/sustainability" variant="outline">Read our approach</PillLink></Reveal>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:col-span-7">
        <RevealImage src={img("photo-1470115636492-6d2b56f9146d", 1200)} alt="Green landscape at sunrise" className="row-span-2 aspect-[3/5] rounded-[var(--radius-panel)]" />
        <RevealImage src={img("photo-1606744824163-985d376605aa", 900)} alt="Close-up of natural cotton fabric texture" className="aspect-square rounded-[var(--radius-card)]" />
        <RevealImage src={img("photo-1597484661643-2f5fef640dd1", 900)} alt="Raw cotton bolls" className="aspect-square rounded-[var(--radius-card)]" />
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="container-site pb-8">
      <div className="relative overflow-hidden rounded-[var(--radius-panel)]">
        <img src={img("photo-1556905055-8f358a7a47b2", 2200)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-navy/55" />
        <div className="relative flex min-h-[560px] items-center justify-center p-5 md:p-16">
          <Reveal className="glass-dark max-w-2xl rounded-[var(--radius-card)] p-8 text-center md:p-14">
            <h2 className="text-4xl font-bold md:text-5xl">Let's Create Something Exceptional.</h2>
            <p className="mt-5 text-lg text-navy-foreground/85">Looking for a reliable apparel manufacturing partner? Let's discuss your next project.</p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <PillLink to="/quote">Request a Quote</PillLink>
              <PillLink to="/contact" variant="glass">Contact Our Team</PillLink>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Home() {
  return (<><Hero /><Intro /><Capabilities /><Manufacturing /><Process /><Products /><Quality /><Sustainability /><FinalCTA /></>);
}
