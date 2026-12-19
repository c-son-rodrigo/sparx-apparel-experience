import { createFileRoute } from "@tanstack/react-router";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Field, TextArea, TextInput } from "@/components/site/fields";
import { Placeholder, pageHead } from "@/components/site/Page";
import { Arrow, PillLink, pillClass } from "@/components/site/PillButton";
import { supabase } from "@/integrations/supabase/client";
import { contactSchema } from "@/lib/forms";
import { useSiteContent } from "@/hooks/use-site-content";
import { img } from "@/lib/site";

export const Route = createFileRoute("/contact")({ head: () => pageHead("Contact Us", "Get in touch with the Sparx Apparels team about your next project."), component: Page });

function Page() {
  const { data: content } = useSiteContent();
  const [f, setF] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = contactSchema.safeParse(f);
    if (!r.success) { const errs: Record<string, string> = {}; for (const i of r.error.issues) errs[String(i.path[0])] ??= i.message; setErrors(errs); return; }
    setErrors({}); setBusy(true);
    const { error } = await supabase.from("contact_messages").insert({ ...r.data, subject: r.data.subject || null });
    setBusy(false);
    if (error) { toast.error("Your message couldn't be sent. Please try again."); return; }
    toast.success("Message sent — we'll be in touch soon.");
    setF({ name: "", email: "", subject: "", message: "" });
  };
  return (
    <section className="container-site grid gap-6 pb-10 pt-28 md:pt-32 lg:grid-cols-2">
      <div className="relative min-h-[420px] overflow-hidden rounded-[var(--radius-panel)]">
        <img src={img("photo-1497366216548-37526070297c", 1600)} alt="Sparx office" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-navy/45" />
        <div className="relative flex h-full flex-col justify-end p-5 sm:p-8 text-navy-foreground md:p-12">
          <h1 className="text-4xl font-bold md:text-6xl">Let's talk.</h1>
          <p className="mt-4 max-w-md text-navy-foreground/85">Whether it's a new collection or a uniform programme, we'd love to hear about it.</p>
          <div className="glass-dark mt-8 space-y-3 rounded-[var(--radius-card)] p-6 text-sm">
            <p className="flex items-center gap-3"><Mail className="h-4 w-4 shrink-0 text-primary" /><span className="min-w-0 break-words">{content?.["contact_email"] ? <a href={`mailto:${content["contact_email"]}`}>{content["contact_email"]}</a> : <Placeholder>[Contact email]</Placeholder>}</span></p>
            <p className="flex items-center gap-3"><Phone className="h-4 w-4 shrink-0 text-primary" /><span className="min-w-0">{content?.["contact_phone"] ? <a href={`tel:${content["contact_phone"]}`}>{content["contact_phone"]}</a> : <Placeholder>[Contact phone]</Placeholder>}</span></p>
            <p className="flex items-center gap-3"><MapPin className="h-4 w-4 shrink-0 text-primary" /><span className="min-w-0">{content?.["factory_address"] || <Placeholder>[Factory address]</Placeholder>}</span></p>
            <div className="flex gap-2 pt-2">{[{ icon: Linkedin, name: "LinkedIn", key: "linkedin_url" }, { icon: Instagram, name: "Instagram", key: "instagram_url" }, { icon: Facebook, name: "Facebook", key: "facebook_url" }].filter((item) => content?.[item.key]).map((item) => <a key={item.key} href={content?.[item.key]} target="_blank" rel="noopener noreferrer" aria-label={item.name} className="grid h-10 w-10 place-items-center rounded-full border border-navy-foreground/20"><item.icon className="h-4 w-4" /></a>)}</div>
          </div>
        </div>
      </div>
      <div className="space-y-6">
        <form onSubmit={submit} noValidate className="glass-light space-y-4 rounded-[var(--radius-panel)] bg-soft p-6 md:p-10">
          <h2 className="text-2xl font-bold">Send a message</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="c-name" label="Name *" error={errors["name"]}><TextInput id="c-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
            <Field id="c-email" label="Email *" error={errors["email"]}><TextInput id="c-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          </div>
          <Field id="c-subj" label="Subject"><TextInput id="c-subj" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></Field>
          <Field id="c-msg" label="Message *" error={errors["message"]}><TextArea id="c-msg" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></Field>
          <button disabled={busy} className={pillClass("red")}>{busy ? "Sending…" : "Send message"}<Arrow /></button>
        </form>
        <div className="grid min-h-40 place-items-center rounded-[var(--radius-card)] border border-dashed border-border bg-soft p-6 text-center text-sm text-muted-foreground">{content?.["map_url"] ? <a href={content["map_url"]} target="_blank" rel="noopener noreferrer" className={pillClass("navy")}><MapPin className="h-4 w-4" />View factory location</a> : "Factory location will be added here."}</div>
        <div className="flex flex-col items-start justify-between gap-4 rounded-[var(--radius-card)] bg-navy p-8 text-navy-foreground sm:flex-row sm:items-center">
          <p className="font-display text-xl font-semibold">Have a business enquiry?</p><PillLink to="/quote">Request a Quote</PillLink>
        </div>
      </div>
    </section>
  );
}
