import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft, Box, CreditCard, FileText, Inbox, LayoutDashboard, LogOut,
  Mail, Package, Pencil, Plus, Settings, ShoppingBag, Trash2, Users,
} from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import {
  deleteContactMessage, getAdminDashboard, getQuoteAttachment, saveSiteContent, updateQuoteStatus,
} from "@/lib/admin.functions";
import { Logo } from "@/components/site/Logo";
import { Field, TextInput, inputClass } from "@/components/site/fields";
import { pillClass } from "@/components/site/PillButton";
import { cn } from "@/lib/utils";
import { ClientProfileForm, InvoiceForm, OrderForm, ProductForm } from "./AdminForms";
import { AdminModal, EmptyState, StatusBadge, adminCard, formatDate, formatMoney } from "./ui";

type Quote = Tables<"quote_requests">;
type Message = Tables<"contact_messages">;
type Product = Tables<"products">;
type Profile = Tables<"profiles">;
type Order = Tables<"orders">;
type Invoice = Tables<"invoices">;
type Payment = Tables<"payments">;
type Content = Tables<"site_content">;
type Subscriber = Tables<"newsletter_subscribers">;
type Role = Tables<"user_roles">;

export type DashboardData = {
  quotes: Quote[];
  messages: Message[];
  products: Product[];
  orders: Order[];
  invoices: Invoice[];
  payments: Payment[];
  profiles: Profile[];
  roles: Role[];
  content: Content[];
  subscribers: Subscriber[];
};

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "enquiries", label: "Enquiries", icon: Inbox },
  { id: "products", label: "Products", icon: Package },
  { id: "clients", label: "Clients", icon: Users },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "invoices", label: "Invoices", icon: FileText },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "content", label: "Site details", icon: Settings },
] as const;

type Editor =
  | { type: "product"; item?: Product }
  | { type: "order"; item?: Order }
  | { type: "invoice"; item?: Invoice }
  | { type: "client"; item: Profile }
  | null;

export function AdminDashboard({ tab, onTab }: { tab: string; onTab: (tab: string) => void }) {
  const loadDashboard = useServerFn(getAdminDashboard);
  const changeQuoteStatus = useServerFn(updateQuoteStatus);
  const removeMessage = useServerFn(deleteContactMessage);
  const prepareAttachment = useServerFn(getQuoteAttachment);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [editor, setEditor] = useState<Editor>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const query = useQuery<DashboardData>({ queryKey: ["admin-dashboard"], queryFn: () => loadDashboard(), retry: false });
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    await queryClient.invalidateQueries({ queryKey: ["products"] });
    await queryClient.invalidateQueries({ queryKey: ["site-content"] });
  };
  const saved = () => { setEditor(null); void refresh(); };
  const statusMutation = useMutation({
    mutationFn: changeQuoteStatus,
    onSuccess: () => { toast.success("Enquiry status updated"); void refresh(); },
    onError: () => toast.error("The status could not be updated"),
  });
  const deleteMutation = useMutation({
    mutationFn: removeMessage,
    onSuccess: () => { setMessage(null); toast.success("Message deleted"); void refresh(); },
    onError: () => toast.error("The message could not be deleted"),
  });
  const attachmentMutation = useMutation({
    mutationFn: prepareAttachment,
    onSuccess: ({ url }) => { window.location.assign(url); },
    onError: () => toast.error("The attachment could not be downloaded"),
  });
  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };

  const activeTab = tabs.some((item) => item.id === tab) ? tab : "overview";
  const title = tabs.find((item) => item.id === activeTab)?.label ?? "Overview";

  return <div className="min-h-screen bg-soft text-foreground lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
    <aside className="border-b border-border bg-navy text-navy-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0">
      <div className="flex h-20 items-center justify-between px-5 lg:h-24 lg:px-6">
        <Link to="/" aria-label="Sparx Apparels home"><Logo onDark className="h-8" /></Link>
        <span className="rounded-full bg-navy-foreground/10 px-3 py-1 text-xs font-semibold">Admin</span>
      </div>
      <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:px-4 lg:pb-0">
        {tabs.map((item) => <button key={item.id} type="button" onClick={() => onTab(item.id)} aria-current={activeTab === item.id ? "page" : undefined} className={cn(
          "flex shrink-0 items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition lg:rounded-[var(--radius-input)]",
          activeTab === item.id ? "bg-primary text-primary-foreground" : "text-navy-foreground/70 hover:bg-navy-foreground/10 hover:text-navy-foreground",
        )}><item.icon className="h-4 w-4 shrink-0" />{item.label}</button>)}
      </nav>
      <div className="hidden space-y-1 border-t border-navy-foreground/10 p-4 lg:block">
        <Link to="/portal" className="flex items-center gap-3 rounded-[var(--radius-input)] px-4 py-2.5 text-sm text-navy-foreground/70 hover:bg-navy-foreground/10"><ArrowLeft className="h-4 w-4" />Client portal</Link>
        <button type="button" onClick={() => void signOut()} className="flex w-full items-center gap-3 rounded-[var(--radius-input)] px-4 py-2.5 text-left text-sm text-navy-foreground/70 hover:bg-navy-foreground/10"><LogOut className="h-4 w-4" />Sign out</button>
      </div>
    </aside>

    <main className="min-w-0 p-4 sm:p-6 lg:p-10">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Sparx workspace</p><h1 className="mt-1 truncate text-3xl font-bold sm:text-4xl">{title}</h1></div>
        <button type="button" onClick={() => void signOut()} aria-label="Sign out" className="grid h-11 w-11 place-items-center rounded-full border border-border bg-background lg:hidden"><LogOut className="h-4 w-4" /></button>
      </header>

      {query.isPending && <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((item) => <div key={item} className="shimmer h-36 rounded-[var(--radius-card)]" />)}</div>}
      {query.isError && <div className="mt-8"><EmptyState title="The dashboard could not load" text="Your admin access could not be confirmed or the data is unavailable. Please try again." /><button type="button" onClick={() => void query.refetch()} className={pillClass("navy", "mt-5")}>Try again</button></div>}
      {query.data && <div className="mt-8">
        {activeTab === "overview" && <Overview data={query.data} onTab={onTab} onQuote={setQuote} />}
        {activeTab === "enquiries" && <Enquiries data={query.data} busy={statusMutation.isPending} onStatus={(id, status) => statusMutation.mutate({ data: { id, status } })} onQuote={setQuote} onMessage={setMessage} />}
        {activeTab === "products" && <Products products={query.data.products} onEdit={(item) => setEditor(item ? { type: "product", item } : { type: "product" })} />}
        {activeTab === "clients" && <Clients data={query.data} onEdit={(item) => setEditor({ type: "client", item })} />}
        {activeTab === "orders" && <Orders data={query.data} onEdit={(item) => setEditor(item ? { type: "order", item } : { type: "order" })} />}
        {activeTab === "invoices" && <Invoices data={query.data} onEdit={(item) => setEditor(item ? { type: "invoice", item } : { type: "invoice" })} />}
        {activeTab === "payments" && <Payments data={query.data} />}
        {activeTab === "content" && <SiteDetails content={query.data.content} subscribers={query.data.subscribers} onSaved={refresh} />}
      </div>}
    </main>

    <AdminModal open={editor?.type === "product"} onClose={() => setEditor(null)} title={editor?.type === "product" && editor.item ? "Edit product" : "Add product"} description="Changes appear in the public catalogue when the product is visible." wide>
      {editor?.type === "product" && <ProductForm key={editor.item?.id ?? "new"} {...(editor.item ? { product: editor.item } : {})} onSaved={saved} />}
    </AdminModal>
    <AdminModal open={editor?.type === "order"} onClose={() => setEditor(null)} title={editor?.type === "order" && editor.item ? "Edit order" : "Create order"} description="Set the client, current production stage and visible progress.">
      {editor?.type === "order" && <OrderForm key={editor.item?.id ?? "new"} {...(editor.item ? { order: editor.item } : {})} clients={query.data?.profiles ?? []} onSaved={saved} />}
    </AdminModal>
    <AdminModal open={editor?.type === "invoice"} onClose={() => setEditor(null)} title={editor?.type === "invoice" && editor.item ? "Edit invoice" : "Create invoice"} description="Invoices become available in the selected client's portal." wide>
      {editor?.type === "invoice" && <InvoiceForm key={editor.item?.id ?? "new"} {...(editor.item ? { invoice: editor.item } : {})} clients={query.data?.profiles ?? []} orders={query.data?.orders ?? []} onSaved={saved} />}
    </AdminModal>
    <AdminModal open={editor?.type === "client"} onClose={() => setEditor(null)} title="Edit client profile" description="The account email is managed by sign-in and cannot be changed here.">
      {editor?.type === "client" && <ClientProfileForm key={editor.item.id} client={editor.item} onSaved={saved} />}
    </AdminModal>

    <AdminModal open={Boolean(quote)} onClose={() => setQuote(null)} title={quote?.full_name ?? "Enquiry"} description={quote ? `${quote.email}${quote.company ? ` · ${quote.company}` : ""}` : undefined} wide>
      {quote && <div className="grid gap-5 sm:grid-cols-2">
        <Detail label="Product" value={quote.product_category} /><Detail label="Estimated quantity" value={quote.quantity} />
        <Detail label="Phone" value={quote.phone} /><Detail label="Country" value={quote.country} />
        <Detail label="Expected delivery" value={formatDate(quote.delivery_date)} /><Detail label="Services" value={quote.services.join(", ") || "Not specified"} />
        <div className="sm:col-span-2"><Detail label="Project description" value={quote.description} /></div>
        {quote.attachment_path && <button type="button" disabled={attachmentMutation.isPending} onClick={() => attachmentMutation.mutate({ data: { path: quote.attachment_path ?? "" } })} className={pillClass("outline", "w-fit")}>{attachmentMutation.isPending ? "Preparing…" : "Download attachment"}</button>}
      </div>}
    </AdminModal>
    <AdminModal open={Boolean(message)} onClose={() => setMessage(null)} title={message?.subject || "Contact message"} description={message ? `${message.name} · ${message.email}` : undefined}>
      {message && <><p className="whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">{message.message}</p><div className="mt-6 flex flex-wrap gap-3"><a href={`mailto:${message.email}`} className={pillClass("navy")}><Mail className="h-4 w-4" />Reply by email</a><button type="button" className={pillClass("outline")} onClick={() => { if (window.confirm("Delete this contact message?")) deleteMutation.mutate({ data: { id: message.id } }); }}><Trash2 className="h-4 w-4" />Delete</button></div></>}
    </AdminModal>
  </div>;
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</p><p className="mt-1 whitespace-pre-wrap break-words text-sm font-medium">{value || "Not provided"}</p></div>;
}

function Overview({ data, onTab, onQuote }: { data: DashboardData; onTab: (tab: string) => void; onQuote: (quote: Quote) => void }) {
  const newQuotes = data.quotes.filter((item) => item.status === "new").length;
  const activeOrders = data.orders.filter((item) => !["delivered", "cancelled"].includes(item.status)).length;
  const outstanding = data.invoices.filter((item) => item.status !== "cancelled").reduce((sum, item) => sum + Math.max(0, item.amount - item.amount_paid), 0);
  const currency = data.invoices[0]?.currency ?? "LKR";
  const stats = [
    { label: "New enquiries", value: String(newQuotes), note: `${data.quotes.length} loaded in total`, tab: "enquiries", icon: Inbox },
    { label: "Active orders", value: String(activeOrders), note: `${data.orders.length} loaded in total`, tab: "orders", icon: ShoppingBag },
    { label: "Visible products", value: String(data.products.filter((item) => item.active).length), note: `${data.products.length} loaded in total`, tab: "products", icon: Box },
    { label: "Outstanding", value: formatMoney(outstanding, currency), note: "Across loaded invoices", tab: "invoices", icon: CreditCard },
  ];
  return <>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => <button type="button" key={stat.label} onClick={() => onTab(stat.tab)} className={cn(adminCard, "p-6 text-left transition hover:-translate-y-1")}><stat.icon className="h-5 w-5 text-primary" /><p className="mt-5 text-sm text-muted-foreground">{stat.label}</p><p className="mt-1 break-words font-display text-3xl font-bold">{stat.value}</p><p className="mt-2 text-xs text-muted-foreground">{stat.note}</p></button>)}</div>
    <section className={cn(adminCard, "mt-6 p-5 sm:p-7")}><div className="flex items-center justify-between gap-4"><h2 className="text-xl font-bold">Latest enquiries</h2><button type="button" onClick={() => onTab("enquiries")} className="text-sm font-semibold text-primary">View all</button></div>
      {data.quotes.length === 0 ? <div className="mt-5"><EmptyState title="No enquiries yet" text="New quote requests will appear here as soon as visitors submit them." /></div> : <div className="mt-5 divide-y divide-border">{data.quotes.slice(0, 5).map((item) => <button type="button" key={item.id} onClick={() => onQuote(item)} className="grid w-full gap-2 py-4 text-left sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"><div className="min-w-0"><p className="truncate font-semibold">{item.full_name}</p><p className="truncate text-sm text-muted-foreground">{item.product_category} · {item.quantity}</p></div><StatusBadge value={item.status} /><span className="text-xs text-muted-foreground">{formatDate(item.created_at)}</span></button>)}</div>}
    </section>
  </>;
}

function Enquiries({ data, busy, onStatus, onQuote, onMessage }: { data: DashboardData; busy: boolean; onStatus: (id: string, status: Quote["status"]) => void; onQuote: (quote: Quote) => void; onMessage: (message: Message) => void }) {
  return <div className="grid gap-6 xl:grid-cols-2">
    <section className={cn(adminCard, "min-w-0 p-5 sm:p-6")}><h2 className="text-xl font-bold">Quote requests</h2><div className="mt-5 space-y-3">{data.quotes.length === 0 ? <EmptyState title="No quote requests" text="Submitted project forms will appear here." /> : data.quotes.map((item) => <article key={item.id} className="rounded-[var(--radius-input)] border border-border p-4"><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><button type="button" onClick={() => onQuote(item)} className="min-w-0 text-left"><p className="truncate font-semibold">{item.full_name}</p><p className="truncate text-sm text-muted-foreground">{item.product_category} · {item.quantity}</p></button><StatusBadge value={item.status} /></div><div className="mt-4 flex flex-wrap items-center justify-between gap-3"><select aria-label={`Status for ${item.full_name}`} disabled={busy} className="rounded-full border border-input bg-background px-3 py-2 text-xs" value={item.status} onChange={(event) => onStatus(item.id, event.target.value)}>{["new", "reviewing", "quoted", "archived"].map((status) => <option key={status}>{status}</option>)}</select><button type="button" onClick={() => onQuote(item)} className="text-xs font-semibold text-primary">View details</button></div></article>)}</div></section>
    <section className={cn(adminCard, "min-w-0 p-5 sm:p-6")}><h2 className="text-xl font-bold">Contact messages</h2><div className="mt-5 space-y-3">{data.messages.length === 0 ? <EmptyState title="No contact messages" text="Messages from the contact page will appear here." /> : data.messages.map((item) => <button type="button" key={item.id} onClick={() => onMessage(item)} className="block w-full rounded-[var(--radius-input)] border border-border p-4 text-left"><p className="font-semibold">{item.subject || "General enquiry"}</p><p className="mt-1 text-sm text-muted-foreground">{item.name} · {item.email}</p><p className="mt-2 line-clamp-2 text-sm">{item.message}</p><p className="mt-3 text-xs text-muted-foreground">{formatDate(item.created_at)}</p></button>)}</div></section>
  </div>;
}

function Products({ products, onEdit }: { products: Product[]; onEdit: (product?: Product) => void }) {
  return <section><div className="mb-5 flex justify-end"><button type="button" onClick={() => onEdit()} className={pillClass("red")}><Plus className="h-4 w-4" />Add product</button></div>{products.length === 0 ? <EmptyState title="No products" text="Add your first catalogue product." /> : <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{products.map((item) => <article key={item.id} className={cn(adminCard, "overflow-hidden")}><div className="relative aspect-[16/10] bg-muted"><img src={item.images[0] ?? ""} alt="" loading="lazy" className="h-full w-full object-cover" /><span className="absolute right-3 top-3"><StatusBadge value={item.active ? "active" : "hidden"} /></span></div><div className="p-5"><p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">{item.category}</p><h2 className="mt-2 text-xl font-bold">{item.name}</h2><p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{item.description}</p><div className="mt-5 flex items-center justify-between gap-3"><span className="text-xs text-muted-foreground">Order: {item.sort_order}</span><button type="button" onClick={() => onEdit(item)} className={pillClass("outline", "px-4 py-2")}><Pencil className="h-4 w-4" />Edit</button></div></div></article>)}</div>}</section>;
}

function Clients({ data, onEdit }: { data: DashboardData; onEdit: (client: Profile) => void }) {
  return <section className={cn(adminCard, "p-5 sm:p-6")}><h2 className="text-xl font-bold">Client accounts</h2>{data.profiles.length === 0 ? <div className="mt-5"><EmptyState title="No registered clients" text="Profiles appear automatically when clients create an account." /></div> : <div className="mt-5 divide-y divide-border">{data.profiles.map((client) => { const roles = data.roles.filter((role) => role.user_id === client.id).map((role) => role.role); return <div key={client.id} className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"><div className="min-w-0"><p className="truncate font-semibold">{client.full_name || client.company || "Unnamed account"}</p><p className="truncate text-sm text-muted-foreground">{client.email}{client.company ? ` · ${client.company}` : ""}</p></div><div className="flex gap-1">{roles.map((role) => <StatusBadge key={role} value={role} />)}</div><button type="button" onClick={() => onEdit(client)} className={pillClass("outline", "w-fit px-4 py-2")}><Pencil className="h-4 w-4" />Edit</button></div>; })}</div>}</section>;
}

function Orders({ data, onEdit }: { data: DashboardData; onEdit: (order?: Order) => void }) {
  const clientName = (id: string) => data.profiles.find((item) => item.id === id)?.email ?? "Unknown client";
  return <section><div className="mb-5 flex justify-end"><button type="button" onClick={() => onEdit()} disabled={data.profiles.length === 0} className={pillClass("red")}><Plus className="h-4 w-4" />Create order</button></div>{data.profiles.length === 0 ? <EmptyState title="A client is required" text="Once a client registers, you can assign an order to their account." /> : data.orders.length === 0 ? <EmptyState title="No orders" text="Create an order to start tracking production." /> : <div className="space-y-3">{data.orders.map((item) => <article key={item.id} className={cn(adminCard, "p-5")}><div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-center"><div className="min-w-0"><p className="text-xs font-semibold text-primary">{item.reference}</p><h2 className="mt-1 truncate text-lg font-bold">{item.title}</h2><p className="truncate text-sm text-muted-foreground">{clientName(item.client_id)}</p></div><StatusBadge value={item.status} /><button type="button" onClick={() => onEdit(item)} className={pillClass("outline", "w-fit px-4 py-2")}><Pencil className="h-4 w-4" />Update</button></div><div className="mt-4 flex items-center gap-3"><div className="h-2 flex-1 overflow-hidden rounded-full bg-soft"><div className="h-full rounded-full bg-primary" style={{ width: `${item.progress}%` }} /></div><span className="w-10 text-right text-xs font-semibold">{item.progress}%</span></div></article>)}</div>}</section>;
}

function Invoices({ data, onEdit }: { data: DashboardData; onEdit: (invoice?: Invoice) => void }) {
  const clientName = (id: string) => data.profiles.find((item) => item.id === id)?.email ?? "Unknown client";
  return <section><div className="mb-5 flex justify-end"><button type="button" onClick={() => onEdit()} disabled={data.profiles.length === 0} className={pillClass("red")}><Plus className="h-4 w-4" />Create invoice</button></div>{data.invoices.length === 0 ? <EmptyState title="No invoices" text="Create an invoice for a registered client." /> : <div className="space-y-3">{data.invoices.map((item) => <article key={item.id} className={cn(adminCard, "grid gap-4 p-5 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center")}><div className="min-w-0"><p className="font-display text-lg font-bold">{item.number}</p><p className="truncate text-sm text-muted-foreground">{clientName(item.client_id)} · Due {formatDate(item.due_date)}</p></div><div><p className="font-semibold">{formatMoney(item.amount, item.currency)}</p><p className="text-xs text-muted-foreground">{formatMoney(item.amount_paid, item.currency)} paid</p></div><div className="flex items-center gap-3"><StatusBadge value={item.status} /><button type="button" onClick={() => onEdit(item)} aria-label={`Edit invoice ${item.number}`} className="grid h-10 w-10 place-items-center rounded-full border border-border"><Pencil className="h-4 w-4" /></button></div></article>)}</div>}</section>;
}

function Payments({ data }: { data: DashboardData }) {
  return <><div className="mb-6 rounded-[var(--radius-card)] border border-primary/20 bg-accent p-5 text-sm"><p className="font-semibold text-primary">Online payments are awaiting credentials</p><p className="mt-1 text-muted-foreground">No payment buttons are shown until PayHere or Stripe can be connected and verified. Existing transaction records remain visible below.</p></div>{data.payments.length === 0 ? <EmptyState title="No payment records" text="Verified transactions will appear here after a payment provider is connected." /> : <div className="space-y-3">{data.payments.map((item) => <article key={item.id} className={cn(adminCard, "grid gap-3 p-5 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center")}><div className="min-w-0"><p className="font-semibold capitalize">{item.provider}</p><p className="truncate text-xs text-muted-foreground">{item.transaction_ref || "No transaction reference"}</p></div><p className="font-semibold">{formatMoney(item.amount, item.currency)}</p><StatusBadge value={item.status} /></article>)}</div>}</>;
}

function SiteDetails({ content, subscribers, onSaved }: { content: Content[]; subscribers: Subscriber[]; onSaved: () => Promise<void> }) {
  const save = useServerFn(saveSiteContent);
  const initial = Object.fromEntries(content.map((item) => [item.key, item.value]));
  const [form, setForm] = useState<Record<string, string>>(initial);
  const fields = [
    ["contact_email", "Contact email", "email"], ["contact_phone", "Contact phone", "text"],
    ["factory_address", "Factory address", "text"], ["map_url", "Google Maps URL", "url"],
    ["linkedin_url", "LinkedIn URL", "url"], ["instagram_url", "Instagram URL", "url"], ["facebook_url", "Facebook URL", "url"],
  ] as const;
  const mutation = useMutation({
    mutationFn: async () => {
      for (const [key] of fields) await save({ data: { key, value: form[key] ?? "" } });
    },
    onSuccess: async () => { toast.success("Site details updated"); await onSaved(); },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Site details could not be saved"),
  });
  return <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"><form onSubmit={(event) => { event.preventDefault(); mutation.mutate(); }} className={cn(adminCard, "grid gap-4 p-5 sm:grid-cols-2 sm:p-7")}><div className="sm:col-span-2"><h2 className="text-xl font-bold">Public contact and social details</h2><p className="mt-2 text-sm text-muted-foreground">Empty social links are hidden. Contact fields show a marked placeholder until you add confirmed details.</p></div>{fields.map(([key, label, type]) => <div key={key} className={key === "factory_address" ? "sm:col-span-2" : ""}><Field id={`content-${key}`} label={label}><TextInput id={`content-${key}`} type={type} value={form[key] ?? ""} onChange={(event) => setForm({ ...form, [key]: event.target.value })} placeholder={type === "url" ? "https://…" : ""} /></Field></div>)}<div className="sm:col-span-2"><button type="submit" disabled={mutation.isPending} className={pillClass("red")}>{mutation.isPending ? "Saving…" : "Save site details"}</button></div></form><section className={cn(adminCard, "h-fit p-5 sm:p-7")}><Mail className="h-5 w-5 text-primary" /><h2 className="mt-4 text-xl font-bold">Newsletter</h2><p className="mt-1 text-sm text-muted-foreground">{subscribers.length} subscriber{subscribers.length === 1 ? "" : "s"} loaded</p><div className="mt-5 max-h-96 space-y-3 overflow-y-auto">{subscribers.length === 0 ? <p className="text-sm text-muted-foreground">No subscriptions yet.</p> : subscribers.map((item) => <div key={item.id} className="border-b border-border pb-3"><p className="break-words text-sm font-medium">{item.email}</p><p className="mt-1 text-xs text-muted-foreground">{formatDate(item.created_at)}</p></div>)}</div></section></div>;
}
