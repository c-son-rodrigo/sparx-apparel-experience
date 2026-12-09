import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { PageHero, pageHead } from "@/components/site/Page";
import { productCategories } from "@/lib/site";
import { cn } from "@/lib/utils";

export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: async () => {
    const { data, error } = await supabase.from("products").select("*").eq("active", true).order("sort_order");
    if (error) throw error;
    return data;
  },
});

export const Route = createFileRoute("/products/")({
  validateSearch: (s) => z.object({ category: z.string().optional() }).parse(s),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  head: () => pageHead("Products", "T-shirts, polo shirts, hoodies, sweatshirts, sportswear and custom apparel."),
  errorComponent: () => <p className="p-32 text-center">The catalogue couldn't load. Please refresh.</p>,
  notFoundComponent: () => <p className="p-32 text-center">Not found.</p>,
  component: Page,
});

function Page() {
  const { category } = Route.useSearch();
  const { data } = useSuspenseQuery(productsQuery);
  const items = category ? data.filter((p) => p.category === category) : data;
  const cats = ["All", ...productCategories];
  return (
    <>
      <PageHero eyebrow="Products" title="A catalogue built for your brand." text="Every style can be developed in your fabrics, colours and branding." image="photo-1441984904996-e0b6ba687e04" />
      <section className="container-site py-16">
        <div className="mb-10 flex flex-wrap gap-2">
          {cats.map((c) => {
            const on = (c === "All" && !category) || c === category;
            return (
              <Link key={c} to="/products" search={c === "All" ? {} : { category: c }} className="relative rounded-full border border-border px-5 py-2 text-sm font-medium">
                {on && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-primary" />}
                <span className={cn("relative", on && "text-primary-foreground")}>{c}</span>
              </Link>
            );
          })}
        </div>
        <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {items.map((p) => (
              <motion.div layout key={p.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
                <Link to="/products/$slug" params={{ slug: p.slug }} className="group block overflow-hidden rounded-[var(--radius-card)] bg-soft transition-transform hover:-translate-y-1.5">
                  <img src={`${p.images[0] ?? ""}?auto=format&fit=crop&w=900&q=75`} alt={p.name} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                  <div className="p-6">
                    <h2 className="text-xl font-semibold">{p.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
                    <p className="mt-3 text-xs text-muted-foreground">Sizes: {p.sizes.join(", ")} · Colours: {p.colours.join(", ")}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        {items.length === 0 && <p className="text-muted-foreground">No products in this category yet.</p>}
      </section>
    </>
  );
}
