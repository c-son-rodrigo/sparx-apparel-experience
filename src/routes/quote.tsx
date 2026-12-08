import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { QuoteForm } from "@/components/site/QuoteForm";
import { pageHead } from "@/components/site/Page";
import { SplitHeading } from "@/components/site/motion";
import { img } from "@/lib/site";

export const Route = createFileRoute("/quote")({
  validateSearch: (s) => z.object({ category: z.string().optional() }).parse(s),
  head: () => pageHead("Get a Quote", "Tell us about your apparel project and receive a tailored manufacturing quote."),
  component: Quote,
});

function Quote() {
  const { category } = Route.useSearch();
  return (
    <section className="relative min-h-screen overflow-hidden px-4 pb-24 pt-32 md:pt-40">
      <img src={img("photo-1544441893-675973e31985", 2200)} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      <div className="absolute inset-0 bg-navy/50" />
      <div className="relative mx-auto grid max-w-[1200px] items-start gap-10 lg:grid-cols-12">
        <div className="text-navy-foreground lg:col-span-5 lg:pt-10">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-navy-foreground/70">Get a quote</p>
          <SplitHeading as="h1" text="Tell us what you want to make." className="text-4xl font-bold md:text-6xl" />
          <p className="mt-5 text-lg text-navy-foreground/85">Share a few details and our team will come back with timelines, options and pricing.</p>
        </div>
        <div className="glass-light rounded-[var(--radius-panel)] p-6 text-foreground md:p-10 lg:col-span-7"><QuoteForm defaultCategory={category ?? ""} /></div>
      </div>
    </section>
  );
}
