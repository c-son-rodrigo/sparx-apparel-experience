import { Link, type LinkProps } from "@tanstack/react-router";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { ReactNode, MouseEvent } from "react";
import { cn } from "@/lib/utils";

type Variant = "red" | "glass" | "glass-light" | "navy" | "outline";
const styles: Record<Variant, string> = {
  red: "bg-primary text-primary-foreground hover:brightness-110",
  glass: "glass-dark text-navy-foreground",
  "glass-light": "glass-light text-foreground",
  navy: "bg-navy text-navy-foreground",
  outline: "border border-foreground/15 text-foreground hover:border-foreground/40",
};
export const pillClass = (v: Variant = "red", className?: string) =>
  cn("group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-[filter,border-color,background-color] duration-300 disabled:opacity-50", styles[v], className);

export function Arrow() {
  return <ArrowRight className="h-4 w-4 transition-transform duration-500 ease-[var(--ease-brand)] group-hover:translate-x-1" aria-hidden />;
}

/** Magnetic wrapper: drifts gently toward the pointer. */
export function Magnetic({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });
  const move = (e: MouseEvent<HTMLSpanElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.18);
    y.set((e.clientY - r.top - r.height / 2) * 0.25);
  };
  return (
    <motion.span className="inline-flex" style={{ x, y }} onMouseMove={move} onMouseLeave={() => { x.set(0); y.set(0); }} whileHover={{ scale: reduce ? 1 : 1.03 }}>
      {children}
    </motion.span>
  );
}

export function PillLink({ variant = "red", className, children, arrow = true, ...props }: LinkProps & { variant?: Variant; className?: string; children: ReactNode; arrow?: boolean }) {
  return (
    <Magnetic>
      <Link {...props} className={pillClass(variant, className)}>
        {children}
        {arrow && <Arrow />}
      </Link>
    </Magnetic>
  );
}
