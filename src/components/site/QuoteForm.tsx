import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Upload } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { quoteSchema, type QuoteInput } from "@/lib/forms";
import { uploadGuestQuoteFile } from "@/lib/quote-files.functions";
import { productCategories } from "@/lib/site";
import { Field, TextArea, TextInput, inputClass } from "./fields";
import { Arrow, pillClass } from "./PillButton";
import { ease } from "./motion";
import { cn } from "@/lib/utils";

const services = ["Design support", "Fabric sourcing", "Sampling", "Bulk production", "Printing / embroidery", "Labelling & packaging", "Quality inspection", "Logistics"];
const steps = ["Your details", "Your project", "Specifics"];
const stepFields: (keyof QuoteInput)[][] = [["full_name", "company", "email", "phone", "country"], ["product_category", "quantity", "services"], ["description", "delivery_date"]];

export function QuoteForm({ defaultCategory = "" }: { defaultCategory?: string }) {
  const uploadGuestFile = useServerFn(uploadGuestQuoteFile);
  const [step, setStep] = useState(0);
  const [data, setData] = useState<QuoteInput>({ full_name: "", company: "", email: "", phone: "", country: "", product_category: defaultCategory, quantity: "", services: [], description: "", delivery_date: "" });
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [failure, setFailure] = useState("");
  const set = <K extends keyof QuoteInput>(k: K, v: QuoteInput[K]) => setData((d) => ({ ...d, [k]: v }));

  const validate = (fields: (keyof QuoteInput)[]) => {
    const r = quoteSchema.safeParse(data);
    const errs: Record<string, string> = {};
    if (!r.success) for (const i of r.error.issues) { const k = i.path[0] as keyof QuoteInput; if (fields.includes(k) && !errs[k]) errs[k] = i.message; }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };
  const next = () => { if (validate(stepFields[step] ?? [])) setStep((s) => s + 1); };
  const submit = async () => {
    if (!validate(stepFields.flat())) return;
    if (file && file.size > 20 * 1024 * 1024) { setErrors({ file: "Files must be under 20 MB" }); return; }
    setBusy(true); setFailure("");
    const parsed = quoteSchema.parse(data);
    let attachment_path: string | null = null;
    if (file) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user.id) {
        const path = `${session.user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name.replace(/[^\w.-]/g, "_")}`;
        const up = await supabase.storage.from("quote-files").upload(path, file);
        if (up.error) { setBusy(false); setFailure("We couldn't upload your file. Please try again or submit without it."); return; }
        attachment_path = path;
      } else {
        try {
          const body = new FormData();
          body.set("file", file);
          const uploaded = await uploadGuestFile({ data: body });
          attachment_path = uploaded.path;
        } catch {
          setBusy(false);
          setFailure("We couldn't upload your file. Please try again or submit without it.");
          return;
        }
      }
    }
    const { error } = await supabase.from("quote_requests").insert({
      ...parsed, company: parsed.company || null, phone: parsed.phone || null, country: parsed.country || null,
      description: parsed.description || null, delivery_date: parsed.delivery_date || null, attachment_path,
    });
    setBusy(false);
    if (error) { setFailure("Something went wrong sending your request. Please try again."); return; }
    setDone(true);
  };

  if (done) return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease }} className="py-10 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15, type: "spring", stiffness: 260, damping: 18 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-8 w-8" /></motion.div>
      <h3 className="mt-6 text-2xl font-bold">Request received</h3>
      <p className="mx-auto mt-2 max-w-sm text-muted-foreground">Thank you, {data.full_name.split(" ")[0]}. Our team will review your project and reply to {data.email}.</p>
    </motion.div>
  );

  return (
    <div>
      <ol className="mb-8 flex gap-2" aria-label="Form progress">
        {steps.map((s, i) => (
          <li key={s} className="flex-1">
            <div className="h-1 overflow-hidden rounded-full bg-foreground/10"><motion.div className="h-full bg-primary" animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.5, ease }} /></div>
            <p className={cn("mt-2 text-xs font-medium", i === step ? "text-foreground" : "text-muted-foreground")} aria-current={i === step ? "step" : undefined}>{i + 1}. {s}</p>
          </li>
        ))}
      </ol>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.4, ease }} className="grid gap-4 sm:grid-cols-2">
          {step === 0 && <>
            <Field id="q-name" label="Full name *" error={errors["full_name"]}><TextInput id="q-name" value={data.full_name} onChange={(e) => set("full_name", e.target.value)} autoComplete="name" /></Field>
            <Field id="q-company" label="Company"><TextInput id="q-company" value={data.company} onChange={(e) => set("company", e.target.value)} autoComplete="organization" /></Field>
            <Field id="q-email" label="Email *" error={errors["email"]}><TextInput id="q-email" type="email" value={data.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" /></Field>
            <Field id="q-phone" label="Phone"><TextInput id="q-phone" type="tel" value={data.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" /></Field>
            <Field id="q-country" label="Country"><TextInput id="q-country" value={data.country} onChange={(e) => set("country", e.target.value)} autoComplete="country-name" /></Field>
          </>}
          {step === 1 && <>
            <Field id="q-cat" label="Product category *" error={errors["product_category"]}>
              <select id="q-cat" className={inputClass} value={data.product_category} onChange={(e) => set("product_category", e.target.value)}>
                <option value="">Select…</option>{productCategories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field id="q-qty" label="Estimated quantity *" error={errors["quantity"]}><TextInput id="q-qty" placeholder="e.g. 2,000 pieces" value={data.quantity} onChange={(e) => set("quantity", e.target.value)} /></Field>
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-medium">Required services</legend>
              <div className="flex flex-wrap gap-2">
                {services.map((s) => { const on = data.services.includes(s); return (
                  <button type="button" key={s} aria-pressed={on} onClick={() => set("services", on ? data.services.filter((x) => x !== s) : [...data.services, s])}
                    className={cn("rounded-full border px-4 py-2 text-sm transition", on ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background/70 hover:border-foreground/30")}>{s}</button>
                ); })}
              </div>
            </fieldset>
          </>}
          {step === 2 && <>
            <div className="sm:col-span-2"><Field id="q-desc" label="Project description"><TextArea id="q-desc" value={data.description} onChange={(e) => set("description", e.target.value)} placeholder="Fabric, fit, branding, references…" /></Field></div>
            <Field id="q-date" label="Expected delivery date"><TextInput id="q-date" type="date" value={data.delivery_date} onChange={(e) => set("delivery_date", e.target.value)} /></Field>
            <Field id="q-file" label="Attachment (tech pack, artwork)" error={errors["file"]}>
              <label htmlFor="q-file" className={cn(inputClass, "flex cursor-pointer items-center gap-2 text-muted-foreground")}><Upload className="h-4 w-4 shrink-0" /><span className="truncate">{file ? file.name : "Choose a file (max 20 MB)"}</span></label>
              <input id="q-file" type="file" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </Field>
          </>}
        </motion.div>
      </AnimatePresence>
      {failure && <p className="mt-4 text-sm text-destructive" role="alert">{failure}</p>}
      <div className="mt-8 flex justify-between gap-3">
        <button type="button" onClick={() => setStep((s) => s - 1)} disabled={step === 0} className={pillClass("outline", step === 0 ? "invisible" : "")}>Back</button>
        {step < steps.length - 1
          ? <button type="button" onClick={next} className={pillClass("navy")}>Continue<Arrow /></button>
          : <button type="button" onClick={submit} disabled={busy} className={pillClass("red")}>{busy ? "Sending…" : "Submit request"}<Arrow /></button>}
      </div>
    </div>
  );
}
