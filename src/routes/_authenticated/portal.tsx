import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CreditCard, Download, FileText, LogOut, Package, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getPortalData } from "@/lib/portal.functions";
import { downloadInvoice } from "@/lib/download";
import { pillClass } from "@/components/site/PillButton";
import { pageHead } from "@/components/site/Page";
import { EmptyState, StatusBadge, formatDate, formatMoney } from "@/components/admin/ui";

export const Route = createFileRoute("/_authenticated/portal")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    return { isAdmin: data === true };
  },
  head: () => ({ meta: [...pageHead("Client Portal", "Your Sparx orders, invoices and payment history.").meta, { name: "robots", content: "noindex, nofollow" }] }),
  component: Page,
});

function Page() {
  const load = useServerFn(getPortalData);
  const { user, isAdmin } = Route.useRouteContext();
  const query = useQuery({ queryKey: ["portal", user.id], queryFn: () => load(), retry: false });
  const queryClient = useQueryClient();
  const navigate = Route.useNavigate();
  const signOut = async () => {
    await queryClient.cancelQueries(); queryClient.clear();
    await supabase.auth.signOut(); await navigate({ to: "/auth", replace: true });
  };
  const data = query.data;
  const balances = new Map<string, number>();
  for (const invoice of data?.invoices ?? []) {
    if (invoice.status !== "cancelled") balances.set(invoice.currency, (balances.get(invoice.currency) ?? 0) + Math.max(0, invoice.amount - invoice.amount_paid));
  }
  return <section className="container-site min-h-screen pb-10 pt-28 md:pt-36">
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:items-center sm:justify-between">
      <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Client portal</p><h1 className="mt-3 text-3xl font-bold md:text-4xl">Welcome back{data?.profile?.full_name ? `, ${data.profile.full_name.split(" ")[0]}` : ""}.</h1><p className="mt-2 truncate text-sm text-muted-foreground">{user.email}</p></div>
      <button onClick={() => void signOut()} className={pillClass("outline", "px-4 py-3")}><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span></button>
    </header>
    {isAdmin && <Link to="/admin" className={pillClass("navy", "mt-6")}><ShieldCheck className="h-4 w-4" />Open admin dashboard</Link>}
    {query.isPending && <div className="mt-8 grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="shimmer h-40 rounded-[var(--radius-card)]" />)}</div>}
    {query.isError && <div className="mt-8"><EmptyState title="Your account could not load" text="Please retry to load your orders and invoices." /><button className={pillClass("navy", "mt-4")} onClick={() => void query.refetch()}>Try again</button></div>}
    {data && <>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="glass-light rounded-[var(--radius-card)] bg-soft p-6"><CreditCard className="h-5 w-5 text-primary" /><p className="mt-4 text-sm text-muted-foreground">Outstanding balance</p><div className="mt-2 font-display text-2xl font-bold">{balances.size ? [...balances].map(([currency, amount]) => <p key={currency}>{formatMoney(amount, currency)}</p>) : "No outstanding invoices"}</div></div>
        <div className="glass-light rounded-[var(--radius-card)] bg-soft p-6"><Package className="h-5 w-5 text-primary" /><p className="mt-4 text-sm text-muted-foreground">Your orders</p><p className="mt-2 font-display text-3xl font-bold">{data.orders.length}</p></div>
        <div className="glass-light rounded-[var(--radius-card)] bg-soft p-6"><FileText className="h-5 w-5 text-primary" /><p className="mt-4 text-sm text-muted-foreground">Online payments</p><p className="mt-2 font-semibold text-primary">Awaiting credentials</p><p className="mt-2 text-xs text-muted-foreground">PayHere / Stripe payments are not enabled yet. Contact our team about your invoice.</p></div>
      </div>
      <section className="mt-10"><h2 className="text-2xl font-bold">Order progress</h2><div className="mt-5 space-y-4">{data.orders.length === 0 ? <EmptyState title="No orders yet" text="Your confirmed production orders will appear here." /> : data.orders.map((order) => <article key={order.id} className="rounded-[var(--radius-card)] border border-border p-5 sm:p-7"><div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"><div className="min-w-0"><p className="text-xs font-semibold text-primary">{order.reference}</p><h3 className="mt-1 text-xl font-bold">{order.title}</h3><p className="mt-1 text-xs text-muted-foreground">Created {formatDate(order.created_at)}</p></div><StatusBadge value={order.status} /></div><div className="mt-5 flex items-center gap-3"><div className="h-2 flex-1 overflow-hidden rounded-full bg-soft"><div className="h-full rounded-full bg-primary" style={{ width: `${order.progress}%` }} /></div><span className="text-sm font-semibold">{order.progress}%</span></div></article>)}</div></section>
      <section className="mt-10"><h2 className="text-2xl font-bold">Invoices</h2><p className="mt-2 text-sm text-muted-foreground">Download an invoice, then open it to print or save as PDF.</p><div className="mt-5 grid gap-4 md:grid-cols-2">{data.invoices.length === 0 ? <div className="md:col-span-2"><EmptyState title="No invoices yet" text="Invoices created by the Sparx team will appear here." /></div> : data.invoices.map((invoice) => <article key={invoice.id} className="rounded-[var(--radius-card)] border border-border p-5 sm:p-7"><div className="flex items-center justify-between gap-3"><h3 className="text-xl font-bold">{invoice.number}</h3><StatusBadge value={invoice.status} /></div><p className="mt-5 font-display text-2xl font-bold">{formatMoney(invoice.amount, invoice.currency)}</p><p className="mt-1 text-sm text-muted-foreground">Paid: {formatMoney(invoice.amount_paid, invoice.currency)} · Due: {formatDate(invoice.due_date)}</p><button type="button" onClick={() => downloadInvoice(invoice)} className={pillClass("outline", "mt-5 px-4 py-2.5")}><Download className="h-4 w-4" />Download invoice</button></article>)}</div></section>
      <section className="mt-10"><h2 className="text-2xl font-bold">Payment history</h2><div className="mt-5 space-y-3">{data.payments.length === 0 ? <EmptyState title="No payments recorded" text="Verified payment references and statuses will appear here." /> : data.payments.map((payment) => <article key={payment.id} className="grid gap-3 rounded-[var(--radius-card)] border border-border p-5 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"><div className="min-w-0"><p className="font-semibold capitalize">{payment.provider}</p><p className="break-words text-xs text-muted-foreground">{payment.transaction_ref || "Reference pending"} · {formatDate(payment.created_at)}</p></div><p className="font-semibold">{formatMoney(payment.amount, payment.currency)}</p><StatusBadge value={payment.status} /></article>)}</div></section>
    </>}
  </section>;
}
