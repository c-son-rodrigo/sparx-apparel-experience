import type { ReactNode } from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const adminCard = "rounded-[var(--radius-card)] border border-border bg-background shadow-[var(--shadow-soft)]";

export function StatusBadge({ value }: { value: string }) {
  const positive = ["paid", "delivered", "quoted", "active", "ready"].includes(value);
  const attention = ["new", "unpaid", "overdue", "pending", "reviewing"].includes(value);
  return <span className={cn(
    "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
    positive ? "bg-emerald-50 text-emerald-800" : attention ? "bg-accent text-primary" : "bg-soft text-muted-foreground",
  )}>{value.replaceAll("_", " ")}</span>;
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return <div className="grid min-h-44 place-items-center rounded-[var(--radius-card)] border border-dashed border-border bg-soft/60 p-8 text-center">
    <div><p className="font-display text-lg font-semibold">{title}</p><p className="mt-2 max-w-sm text-sm text-muted-foreground">{text}</p></div>
  </div>;
}

export function AdminModal({ title, description, open, onClose, children, wide = false }: {
  title: string;
  description?: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return <AnimatePresence>{open && <motion.div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-navy/60 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <motion.section role="dialog" aria-modal="true" aria-label={title} className={cn("my-8 w-full rounded-[var(--radius-card)] bg-background p-6 shadow-[var(--shadow-lift)] md:p-8", wide ? "max-w-3xl" : "max-w-xl")} initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: 0.25 }}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
        <div className="min-w-0"><h2 className="text-2xl font-bold">{title}</h2>{description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}</div>
        <button type="button" onClick={onClose} aria-label="Close dialog" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-soft hover:bg-accent"><X className="h-5 w-5" /></button>
      </div>
      <div className="mt-6">{children}</div>
    </motion.section>
  </motion.div>}</AnimatePresence>;
}

export function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
