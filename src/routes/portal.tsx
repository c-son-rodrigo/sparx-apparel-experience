import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { pillClass } from "@/components/site/PillButton";
import { pageHead } from "@/components/site/Page";

export const Route = createFileRoute("/portal")({ head: () => pageHead("Client Portal", "Orders, invoices and payments for Sparx clients."), component: Page });

type Row = Record<string, unknown>;
function Page() {
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [orders, setOrders] = useState<Row[]>([]); const [invoices, setInvoices] = useState<Row[]>([]); const [payments, setPayments] = useState<Row[]>([]);
  useEffect(() => {
    void supabase.auth.getUser().then(async ({ data }) => {
      setEmail(data.user?.email ?? null);
      if (!data.user) return;
      const [o, i, p] = await Promise.all([supabase.from("orders").select("*"), supabase.from("invoices").select("*"), supabase.from("payments").select("*")]);
      setOrders(o.data ?? []); setInvoices(i.data ?? []); setPayments(p.data ?? []);
    });
  }, []);
  if (email === undefined) return <div className="container-site pt-40"><div className="shimmer h-40 rounded-[var(--radius-card)]" /></div>;
  if (!email) return <div className="container-site pt-40 text-center"><h1 className="text-4xl font-bold">Client Portal</h1><p className="mt-3 text-muted-foreground">Sign in to view your orders and invoices.</p><Link to="/auth" className={pillClass("red", "mt-6")}>Sign in</Link></div>;
  const outstanding = invoices.reduce((s, i) => s + Number(i["amount"]) - Number(i["amount_paid"]), 0);
  const card = "glass-light rounded-[var(--radius-card)] bg-soft p-6";
  return (
    <section className="container-site pb-16 pt-32">
      <div className="flex items-center justify-between"><h1 className="text-4xl font-bold">Welcome back</h1><button className={pillClass("outline")} onClick={() => supabase.auth.signOut().then(() => setEmail(null))}>Sign out</button></div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className={card}><p className="text-sm text-muted-foreground">Outstanding balance</p><p className="mt-2 font-display text-3xl font-bold">{outstanding.toFixed(2)}</p></div>
        <div className={card}><p className="text-sm text-muted-foreground">Orders</p><p className="mt-2 font-display text-3xl font-bold">{orders.length}</p></div>
        <div className={card}><p className="text-sm text-muted-foreground">Online payments</p><p className="mt-2 text-sm font-semibold text-primary">Awaiting credentials (PayHere / Stripe)</p></div>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {([["Orders", orders, ["reference", "title", "status"]], ["Invoices", invoices, ["number", "amount", "status"]], ["Payment history", payments, ["provider", "amount", "status"]]] as const).map(([t, rows, cols]) => (
          <div key={t} className={card}><h2 className="text-lg font-semibold">{t}</h2>
            {rows.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Nothing yet.</p> : <ul className="mt-3 space-y-2 text-sm">{rows.map((r) => <li key={String(r["id"])} className="flex justify-between gap-2">{cols.map((c) => <span key={c}>{String(r[c])}</span>)}</li>)}</ul>}
          </div>
        ))}
      </div>
    </section>
  );
}
