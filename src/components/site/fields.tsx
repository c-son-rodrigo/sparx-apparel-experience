import type { InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const inputClass = "w-full rounded-[var(--radius-input)] border border-input bg-background/80 min-w-0 px-4 py-3 text-base sm:text-sm outline-hidden transition focus:border-primary focus:ring-3 focus:ring-primary/15";
export function Field({ label, error, children, id }: { label: string; error?: string | undefined; children: ReactNode; id: string }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive" role="alert">{error}</p>}
    </div>
  );
}
export function TextInput({ className, ...p }: InputHTMLAttributes<HTMLInputElement>) { return <input {...p} className={cn(inputClass, className)} />; }
export function TextArea({ className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea {...p} className={cn(inputClass, "min-h-32", className)} />; }
