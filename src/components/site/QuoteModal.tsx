import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useState } from "react";
import { QuoteForm } from "./QuoteForm";
import { Arrow, Magnetic, pillClass } from "./PillButton";

export function QuoteModalButton({ label = "Request Manufacturing Quote" }: { label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Magnetic><button onClick={() => setOpen(true)} className={pillClass("red")}>{label}<Arrow /></button></Magnetic>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="glass-light max-h-[90vh] max-w-2xl overflow-y-auto rounded-[var(--radius-panel)] border-0 p-6 md:p-10">
          <DialogTitle className="font-display text-2xl font-bold">Manufacturing inquiry</DialogTitle>
          <DialogDescription>Tell us about your project and we'll respond with options and pricing.</DialogDescription>
          <div className="mt-4"><QuoteForm /></div>
        </DialogContent>
      </Dialog>
    </>
  );
}
