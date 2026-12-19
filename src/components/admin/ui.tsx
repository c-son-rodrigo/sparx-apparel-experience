import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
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
  description?: string | undefined;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return <Dialog open={open} onOpenChange={(value) => { if (!value) onClose(); }}>
    <DialogContent className={cn("max-h-[90svh] w-[calc(100%-2rem)] overflow-y-auto rounded-[var(--radius-card)] p-6 md:p-8", wide ? "max-w-3xl" : "max-w-xl")}>
      <DialogTitle className="pr-8 text-2xl font-bold">{title}</DialogTitle>
      <DialogDescription>{description ?? "Manage this Sparx record."}</DialogDescription>
      <div className="mt-2">{children}</div>
    </DialogContent>
  </Dialog>;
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
