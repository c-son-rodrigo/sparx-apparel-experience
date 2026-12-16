import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";
import { saveClientProfile, saveInvoice, saveOrder, saveProduct } from "@/lib/admin.functions";
import { Field, TextArea, TextInput, inputClass } from "@/components/site/fields";
import { pillClass } from "@/components/site/PillButton";

const splitList = (value: string) => value.split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
const errorMessage = (error: unknown) => error instanceof Error ? error.message : "The change could not be saved";

function SubmitButton({ busy, label }: { busy: boolean; label: string }) {
  return <button type="submit" disabled={busy} className={pillClass("red", "w-full")}>{busy ? "Saving…" : label}</button>;
}

export function ProductForm({ product, onSaved }: { product?: Tables<"products">; onSaved: () => void }) {
  const save = useServerFn(saveProduct);
  const [form, setForm] = useState({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    category: product?.category ?? "T-shirts",
    description: product?.description ?? "",
    sizes: product?.sizes.join(", ") ?? "S, M, L, XL",
    colours: product?.colours.join(", ") ?? "",
    images: product?.images.join("\n") ?? "",
    sort_order: String(product?.sort_order ?? 0),
    active: product?.active ?? true,
  });
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: () => { toast.success(product ? "Product updated" : "Product added"); onSaved(); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const set = (key: keyof typeof form, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    mutation.mutate({ data: {
      ...(product ? { id: product.id } : {}),
      name: form.name,
      slug: form.slug,
      category: form.category,
      description: form.description,
      sizes: splitList(form.sizes),
      colours: splitList(form.colours),
      images: splitList(form.images),
      sort_order: Number(form.sort_order),
      active: form.active,
    } });
  };
  return <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
    <Field id="product-name" label="Product name"><TextInput id="product-name" required maxLength={120} value={form.name} onChange={(event) => set("name", event.target.value)} /></Field>
    <Field id="product-slug" label="URL slug"><TextInput id="product-slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={form.slug} onChange={(event) => set("slug", event.target.value.toLowerCase())} placeholder="classic-crew-tee" /></Field>
    <Field id="product-category" label="Category"><TextInput id="product-category" required maxLength={60} value={form.category} onChange={(event) => set("category", event.target.value)} /></Field>
    <Field id="product-sort" label="Catalogue order"><TextInput id="product-sort" required type="number" min={0} max={10000} value={form.sort_order} onChange={(event) => set("sort_order", event.target.value)} /></Field>
    <div className="sm:col-span-2"><Field id="product-description" label="Description"><TextArea id="product-description" required maxLength={2000} value={form.description} onChange={(event) => set("description", event.target.value)} /></Field></div>
    <Field id="product-sizes" label="Sizes (comma separated)"><TextInput id="product-sizes" value={form.sizes} onChange={(event) => set("sizes", event.target.value)} /></Field>
    <Field id="product-colours" label="Colours (comma separated)"><TextInput id="product-colours" value={form.colours} onChange={(event) => set("colours", event.target.value)} /></Field>
    <div className="sm:col-span-2"><Field id="product-images" label="Image URLs (one per line)"><TextArea id="product-images" required value={form.images} onChange={(event) => set("images", event.target.value)} placeholder="https://images.unsplash.com/…" /></Field></div>
    <label className="flex w-fit items-center gap-3 text-sm font-medium sm:col-span-2"><input type="checkbox" className="h-4 w-4 accent-[var(--primary)]" checked={form.active} onChange={(event) => set("active", event.target.checked)} />Visible in the public catalogue</label>
    <div className="sm:col-span-2"><SubmitButton busy={mutation.isPending} label={product ? "Save product" : "Add product"} /></div>
  </form>;
}

export function OrderForm({ order, clients, onSaved }: { order?: Tables<"orders">; clients: Tables<"profiles">[]; onSaved: () => void }) {
  const save = useServerFn(saveOrder);
  const [form, setForm] = useState({
    client_id: order?.client_id ?? clients[0]?.id ?? "",
    reference: order?.reference ?? "",
    title: order?.title ?? "",
    status: order?.status ?? "confirmed",
    progress: String(order?.progress ?? 0),
  });
  const mutation = useMutation({ mutationFn: save, onSuccess: () => { toast.success(order ? "Order updated" : "Order created"); onSaved(); }, onError: (error) => toast.error(errorMessage(error)) });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    mutation.mutate({ data: { ...(order ? { id: order.id } : {}), ...form, progress: Number(form.progress) } });
  };
  return <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
    <div className="sm:col-span-2"><Field id="order-client" label="Client"><select id="order-client" required className={inputClass} value={form.client_id} onChange={(event) => setForm({ ...form, client_id: event.target.value })}><option value="">Select a client</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.full_name || client.company || client.email}</option>)}</select></Field></div>
    <Field id="order-reference" label="Order reference"><TextInput id="order-reference" required maxLength={80} value={form.reference} onChange={(event) => setForm({ ...form, reference: event.target.value })} placeholder="SPX-1001" /></Field>
    <Field id="order-title" label="Order title"><TextInput id="order-title" required maxLength={180} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Spring polo programme" /></Field>
    <Field id="order-status" label="Status"><select id="order-status" className={inputClass} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{["confirmed", "in_production", "quality_check", "ready", "delivered", "cancelled"].map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select></Field>
    <Field id="order-progress" label="Progress (0–100%)"><TextInput id="order-progress" type="range" min={0} max={100} step={5} value={form.progress} onChange={(event) => setForm({ ...form, progress: event.target.value })} /><span className="mt-1 block text-right text-xs text-muted-foreground">{form.progress}%</span></Field>
    <div className="sm:col-span-2"><SubmitButton busy={mutation.isPending} label={order ? "Save order" : "Create order"} /></div>
  </form>;
}

export function InvoiceForm({ invoice, clients, orders, onSaved }: { invoice?: Tables<"invoices">; clients: Tables<"profiles">[]; orders: Tables<"orders">[]; onSaved: () => void }) {
  const save = useServerFn(saveInvoice);
  const [form, setForm] = useState({
    client_id: invoice?.client_id ?? clients[0]?.id ?? "",
    order_id: invoice?.order_id ?? "",
    number: invoice?.number ?? "",
    amount: String(invoice?.amount ?? ""),
    amount_paid: String(invoice?.amount_paid ?? 0),
    currency: invoice?.currency ?? "LKR",
    status: invoice?.status ?? "unpaid",
    due_date: invoice?.due_date ?? "",
  });
  const mutation = useMutation({ mutationFn: save, onSuccess: () => { toast.success(invoice ? "Invoice updated" : "Invoice created"); onSaved(); }, onError: (error) => toast.error(errorMessage(error)) });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    mutation.mutate({ data: {
      ...(invoice ? { id: invoice.id } : {}),
      client_id: form.client_id,
      order_id: form.order_id || null,
      number: form.number,
      amount: Number(form.amount),
      amount_paid: Number(form.amount_paid),
      currency: form.currency,
      status: form.status,
      due_date: form.due_date || null,
    } });
  };
  const clientOrders = orders.filter((order) => order.client_id === form.client_id);
  return <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
    <Field id="invoice-client" label="Client"><select id="invoice-client" required className={inputClass} value={form.client_id} onChange={(event) => setForm({ ...form, client_id: event.target.value, order_id: "" })}><option value="">Select a client</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.full_name || client.company || client.email}</option>)}</select></Field>
    <Field id="invoice-order" label="Related order (optional)"><select id="invoice-order" className={inputClass} value={form.order_id} onChange={(event) => setForm({ ...form, order_id: event.target.value })}><option value="">No related order</option>{clientOrders.map((order) => <option key={order.id} value={order.id}>{order.reference} — {order.title}</option>)}</select></Field>
    <Field id="invoice-number" label="Invoice number"><TextInput id="invoice-number" required maxLength={80} value={form.number} onChange={(event) => setForm({ ...form, number: event.target.value })} placeholder="INV-1001" /></Field>
    <Field id="invoice-due" label="Due date"><TextInput id="invoice-due" type="date" value={form.due_date} onChange={(event) => setForm({ ...form, due_date: event.target.value })} /></Field>
    <Field id="invoice-amount" label="Invoice total"><TextInput id="invoice-amount" required type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></Field>
    <Field id="invoice-paid" label="Amount already paid"><TextInput id="invoice-paid" required type="number" min="0" step="0.01" value={form.amount_paid} onChange={(event) => setForm({ ...form, amount_paid: event.target.value })} /></Field>
    <Field id="invoice-currency" label="Currency"><select id="invoice-currency" className={inputClass} value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value })}>{["LKR", "USD", "EUR", "GBP"].map((currency) => <option key={currency}>{currency}</option>)}</select></Field>
    <Field id="invoice-status" label="Status"><select id="invoice-status" className={inputClass} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{["unpaid", "partial", "paid", "overdue", "cancelled"].map((status) => <option key={status}>{status}</option>)}</select></Field>
    <div className="sm:col-span-2"><SubmitButton busy={mutation.isPending} label={invoice ? "Save invoice" : "Create invoice"} /></div>
  </form>;
}

export function ClientProfileForm({ client, onSaved }: { client: Tables<"profiles">; onSaved: () => void }) {
  const save = useServerFn(saveClientProfile);
  const [fullName, setFullName] = useState(client.full_name ?? "");
  const [company, setCompany] = useState(client.company ?? "");
  const mutation = useMutation({ mutationFn: save, onSuccess: () => { toast.success("Client profile updated"); onSaved(); }, onError: (error) => toast.error(errorMessage(error)) });
  return <form onSubmit={(event) => { event.preventDefault(); mutation.mutate({ data: { id: client.id, full_name: fullName || null, company: company || null } }); }} className="space-y-4">
    <Field id="client-email" label="Account email"><TextInput id="client-email" value={client.email} disabled /></Field>
    <Field id="client-name" label="Full name"><TextInput id="client-name" maxLength={120} value={fullName} onChange={(event) => setFullName(event.target.value)} /></Field>
    <Field id="client-company" label="Company"><TextInput id="client-company" maxLength={160} value={company} onChange={(event) => setCompany(event.target.value)} /></Field>
    <SubmitButton busy={mutation.isPending} label="Save client" />
  </form>;
}
