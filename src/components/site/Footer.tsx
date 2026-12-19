import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Linkedin } from "lucide-react";
import { useState } from "react";
import { Logo } from "./Logo";
import { footerLinks } from "@/lib/site";
import { supabase } from "@/integrations/supabase/client";
import { useSiteContent } from "@/hooks/use-site-content";

export function Footer() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const { data: content } = useSiteContent();
  const socials = [
    { icon: Linkedin, name: "LinkedIn", url: content?.["linkedin_url"] },
    { icon: Instagram, name: "Instagram", url: content?.["instagram_url"] },
    { icon: Facebook, name: "Facebook", url: content?.["facebook_url"] },
  ].filter((item) => item.url);
  return (
    <footer className="mt-24 rounded-t-[var(--radius-panel)] bg-navy text-navy-foreground">
      <div className="container-site grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:py-20">
        <div className="min-w-0 sm:col-span-2 lg:col-span-5">
          <Logo onDark className="h-10" />
          <p className="mt-6 max-w-sm text-navy-foreground/75">Driven by craftsmanship, powered by innovation. An apparel manufacturing partner for brands that care about the details.</p>
          <form className="mt-8 flex max-w-md gap-2 rounded-full border border-navy-foreground/20 p-1.5" onSubmit={async (event) => {
            event.preventDefault(); setState("sending");
            try {
              const { error } = await supabase.from("newsletter_subscribers").insert({ email: email.trim().toLowerCase() });
              if (error && error.code !== "23505") { setState("error"); return; }
              setState("done");
            } catch { setState("error"); }
          }}>
            <label htmlFor="nl" className="sr-only">Newsletter email address</label>
            <input id="nl" type="email" required maxLength={320} value={email} onChange={(event) => { setEmail(event.target.value); setState("idle"); }} placeholder="Your email for updates" className="min-w-0 flex-1 bg-transparent px-3 text-base outline-hidden placeholder:text-navy-foreground/60 sm:text-sm" />
            <button disabled={state === "sending" || state === "done"} className="shrink-0 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-70">{state === "done" ? "Subscribed" : state === "sending" ? "Saving…" : "Subscribe"}</button>
          </form>
          <p aria-live="polite" className="mt-2 text-xs text-navy-foreground/75">{state === "done" ? "You're on the list. Thank you for subscribing." : state === "error" ? "We couldn't save your subscription. Please try again." : "Updates from Sparx Apparels. Subscribe with your email."}</p>
        </div>
        {footerLinks.map((col) => (
          <div key={col.title} className="min-w-0 lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-navy-foreground/65">{col.title}</h3>
            <ul className="mt-5 space-y-3">{col.links.map(([to, label]) => <li key={to}><Link to={to} className="text-navy-foreground/85 hover:text-navy-foreground">{label}</Link></li>)}
              {col.title === "Clients" && <li><Link to="/admin" className="text-navy-foreground/85 hover:text-navy-foreground">Admin dashboard</Link></li>}
            </ul>
          </div>
        ))}
        {socials.length > 0 && <div className="lg:col-span-1"><h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-navy-foreground/65">Social</h3><div className="mt-5 flex gap-2 lg:flex-col">{socials.map((item) => <a key={item.name} href={item.url} target="_blank" rel="noopener noreferrer" aria-label={item.name} className="grid h-10 w-10 place-items-center rounded-full border border-navy-foreground/20 hover:bg-navy-foreground/10"><item.icon className="h-4 w-4" /></a>)}</div></div>}
      </div>
      <div className="container-site flex flex-col justify-between gap-2 border-t border-navy-foreground/10 py-6 text-xs text-navy-foreground/65 sm:flex-row">
        <span>© {new Date().getFullYear()} Sparx Apparels. All rights reserved.</span><span>Crafting Apparel. Creating Possibilities.</span>
      </div>
    </footer>
  );
}
