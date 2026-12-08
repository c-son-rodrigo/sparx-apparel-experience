import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ChevronDown, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { Arrow, Magnetic, pillClass } from "./PillButton";
import { ease } from "./motion";
import { capabilities, img, navItems, productCategories } from "@/lib/site";
import { cn } from "@/lib/utils";

const productMenu = [
  { label: "T-shirts", desc: "Everyday jersey essentials", img: "photo-1521572163474-6864f9cf17ab" },
  { label: "Polo shirts", desc: "Structured piqué classics", img: "photo-1586363104862-3a5e2ab60d99" },
  { label: "Hoodies", desc: "Fleece and heavyweight", img: "photo-1556821840-3a63f95609a7" },
  { label: "Sportswear", desc: "Technical performance knits", img: "photo-1517836357463-d25dfeac3438" },
];

export function Navbar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const last = useRef(0);
  const overHero = path === "/" && !scrolled;

  useMotionValueEvent(scrollY, "change", (v) => {
    setScrolled(v > 40);
    setHidden(v > last.current && v > 240 && !menu);
    last.current = v;
  });
  useEffect(() => { setMobile(false); setMenu(null); }, [path]);

  const isActive = (to: string) => (to === "/" ? path === "/" : path.startsWith(to));

  return (
    <>
      <motion.header initial={{ y: -100 }} animate={{ y: hidden && !mobile ? -120 : 0 }} transition={{ duration: 0.5, ease }} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5 md:pt-5" onMouseLeave={() => setMenu(null)}>
        <nav aria-label="Main" className={cn("relative mx-auto flex max-w-[1200px] items-center justify-between rounded-full pl-5 pr-2 transition-all duration-500", overHero ? "glass-dark" : "glass-light text-foreground", scrolled ? "h-14" : "h-16")}>
          <Link to="/" aria-label="Sparx Apparels home" className="shrink-0"><Logo onDark={overHero} className={scrolled ? "h-6" : "h-7"} /></Link>
          <ul className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <li key={item.to} onMouseEnter={() => setMenu("menu" in item ? item.menu : null)}>
                <Link to={item.to} className="relative flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium" aria-current={isActive(item.to) ? "page" : undefined}>
                  {isActive(item.to) && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ duration: 0.5, ease }} />}
                  <span className={cn("relative", isActive(item.to) && "text-primary-foreground")}>{item.label}</span>
                  {"menu" in item && <ChevronDown className={cn("relative h-3.5 w-3.5 opacity-60", isActive(item.to) && "text-primary-foreground")} aria-hidden />}
                </Link>
              </li>
            ))}
          </ul>
          <div className="hidden items-center gap-2 lg:flex">
            <Link to="/portal" className="flex items-center gap-1.5 px-3 text-sm font-medium opacity-90 hover:opacity-100"><UserRound className="h-4 w-4" aria-hidden />Client Portal</Link>
            <Magnetic><Link to="/quote" className={pillClass("red", "py-2.5")}>Get a Quote<Arrow /></Link></Magnetic>
          </div>
          <button className="relative h-11 w-11 rounded-full lg:hidden" aria-label={mobile ? "Close menu" : "Open menu"} aria-expanded={mobile} onClick={() => setMobile((m) => !m)}>
            <motion.span className="absolute left-3 right-3 top-[18px] h-0.5 rounded bg-current" animate={mobile ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }} />
            <motion.span className="absolute left-3 right-3 top-[26px] h-0.5 rounded bg-current" animate={mobile ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }} />
          </button>

          <AnimatePresence>
            {menu && (
              <motion.div key={menu} initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }} transition={{ duration: 0.35, ease }}
                className="glass-light absolute inset-x-0 top-[calc(100%+10px)] rounded-[var(--radius-card)] p-4 text-foreground">
                <div className={cn("grid gap-2", menu === "capabilities" ? "grid-cols-4" : "grid-cols-4")}>
                  {(menu === "capabilities" ? capabilities.map((c) => ({ label: c.title, desc: c.desc, img: c.img })) : productMenu).map((m, i) => (
                    <motion.div key={m.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.035, duration: 0.4, ease }}>
                      <Link to={menu === "capabilities" ? "/capabilities" : "/products"} search={menu === "products" ? { category: m.label } : undefined} className="flex gap-3 rounded-2xl p-2 transition-colors hover:bg-background/70">
                        <img src={img(m.img, 160)} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" loading="lazy" />
                        <span className="min-w-0"><span className="block text-sm font-semibold">{m.label}</span><span className="block text-xs leading-snug text-muted-foreground">{m.desc}</span></span>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </motion.header>
      <AnimatePresence>{mobile && <MobileMenu onClose={() => setMobile(false)} />}</AnimatePresence>
    </>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const el = ref.current;
    el?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !el) return;
      const f = Array.from(el.querySelectorAll<HTMLElement>("a,button"));
      const first = f[0], lastEl = f[f.length - 1];
      if (!first || !lastEl) return;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [onClose]);
  const subs: Record<string, string[]> = { capabilities: capabilities.map((c) => c.title), products: [...productCategories] };
  return (
    <motion.div ref={ref} role="dialog" aria-modal="true" aria-label="Menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}
      className="glass-light fixed inset-0 z-40 flex flex-col overflow-y-auto rounded-none px-6 pb-8 pt-28 text-foreground lg:hidden">
      <ul className="flex-1 space-y-1">
        {navItems.map((item, i) => (
          <motion.li key={item.to} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05, duration: 0.6, ease }} className="border-b border-foreground/10">
            <div className="flex items-center justify-between">
              <Link to={item.to} onClick={onClose} className="block py-4 font-display text-3xl font-semibold tracking-tight">{item.label}</Link>
              {"menu" in item && (
                <button aria-label={`Show ${item.label} links`} aria-expanded={open === item.menu} onClick={() => setOpen(open === item.menu ? null : item.menu)} className="p-3">
                  <ChevronDown className={cn("h-5 w-5 transition-transform", open === item.menu && "rotate-180")} />
                </button>
              )}
            </div>
            <AnimatePresence>
              {"menu" in item && open === item.menu && (
                <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pb-3">
                  {(subs[item.menu] ?? []).map((s) => (
                    <li key={s}><Link to={item.to} search={item.menu === "products" ? { category: s } : undefined} onClick={onClose} className="block py-1.5 text-muted-foreground">{s}</Link></li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </motion.li>
        ))}
        <motion.li initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <Link to="/portal" onClick={onClose} className="flex items-center gap-2 py-5 font-medium"><UserRound className="h-5 w-5" />Client Portal</Link>
        </motion.li>
      </ul>
      <Link to="/quote" onClick={onClose} className={pillClass("red", "mt-6 w-full py-4 text-base")}>Get a Quote<Arrow /></Link>
    </motion.div>
  );
}
