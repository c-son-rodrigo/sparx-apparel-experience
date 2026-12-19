import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { QuoteForm } from "@/components/site/QuoteForm";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params }) => {
    const { data } = await supabase.from("products").select("*").eq("slug", params.slug).maybeSingle();
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.name ?? "Product"} — Sparx Apparels` }, { name: "description", content: loaderData?.description ?? "" }, { property: "og:title", content: loaderData?.name ?? "Product" }, { property: "og:description", content: loaderData?.description ?? "" }, { property: "og:type", content: "product" }, { name: "twitter:card", content: "summary_large_image" }] }),
  errorComponent: () => <p className="p-32 text-center">This product couldn't load.</p>,
  notFoundComponent: () => <p className="p-32 text-center">Product not found.</p>,
  component: Page,
});

function Page() {
  const p = Route.useLoaderData();
  const [i, setI] = useState(0);
  return (
    <section className="container-site grid gap-10 pb-16 pt-28 md:pt-32 lg:grid-cols-2">
      <div>
        <img src={`${p.images[i] ?? ""}?auto=format&fit=crop&w=1400&q=80`} alt={p.name} className="aspect-[4/5] w-full rounded-[var(--radius-panel)] object-cover" />
        <div className="mt-3 flex gap-3 overflow-x-auto pb-2">{p.images.map((src, k) => <button key={src} onClick={() => setI(k)} aria-label={`Image ${k + 1}`} className={`shrink-0 overflow-hidden rounded-2xl border-2 ${k === i ? "border-primary" : "border-transparent"}`}><img src={`${src}?auto=format&fit=crop&w=200&q=70`} alt="" className="h-20 w-20 object-cover" /></button>)}</div>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">{p.category}</p>
        <h1 className="mt-3 text-4xl font-bold md:text-5xl">{p.name}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{p.description}</p>
        <p className="mt-4 text-sm">Sizes: {p.sizes.join(", ")}</p><p className="text-sm">Colours: {p.colours.join(", ")}</p>
        <div className="mt-8 rounded-[var(--radius-card)] bg-soft p-6"><h2 className="mb-4 text-xl font-bold">Enquire about this product</h2><QuoteForm defaultCategory={p.category} /></div>
      </div>
    </section>
  );
}
