import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Linkedin } from "lucide-react";
import { useState } from "react";
import { Logo } from "./Logo";
import { footerLinks } from "@/lib/site";

export function Footer() {
  const [done, setDone] = useState(false);
  return (
    <footer className="mt-24 rounded-t-[var(--radius-panel)] bg-navy text-navy-foreground">
      <div className="container-site grid gap-14 py-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Logo onDark className="h-10" />
          <p className="mt-6 max-w-sm text-navy-foreground/70">Driven by craftsmanship, powered by innovation. An apparel manufacturing partner for brands that care about the details.</p>
          <form className="mt-8 flex max-w-md gap-2 rounded-full border border-navy-foreground/15 p-1.5" onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
            <label htmlFor="nl" className="sr-only">Email address</label>
            <input id="nl" type="email" required placeholder="Your email for updates" className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-hidden placeholder:text-navy-foreground/50" />
            <button className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">{done ? "Thank you" : "Subscribe"}</button>
          </form>
        </div>
        {footerLinks.map((col) => (
          <div key={col.title} className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-navy-foreground/50">{col.title}</h3>
            <ul className="mt-5 space-y-3">
              {col.links.map(([to, label]) => <li key={to}><Link to={to} className="text-navy-foreground/85 hover:text-navy-foreground">{label}</Link></li>)}
            </ul>
          </div>
        ))}
        <div className="lg:col-span-1">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-navy-foreground/50">Social</h3>
          <div className="mt-5 flex gap-2 lg:flex-col">
            {[[Linkedin, "LinkedIn"], [Instagram, "Instagram"], [Facebook, "Facebook"]].map(([Icon, name]) => {
              const I = Icon as typeof Linkedin;
              return <a key={name as string} href="#" aria-label={name as string} className="grid h-10 w-10 place-items-center rounded-full border border-navy-foreground/15 hover:bg-navy-foreground/10"><I className="h-4 w-4" /></a>;
            })}
          </div>
        </div>
      </div>
      <div className="container-site flex flex-col justify-between gap-2 border-t border-navy-foreground/10 py-6 text-xs text-navy-foreground/50 sm:flex-row">
        <span>© {new Date().getFullYear()} Sparx Apparels. All rights reserved.</span>
        <span>Crafting Apparel. Creating Possibilities.</span>
      </div>
    </footer>
  );
}
