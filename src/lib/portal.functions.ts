import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getPortalData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [profile, orders, invoices, payments] = await Promise.all([
      context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle(),
      context.supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(100),
      context.supabase.from("invoices").select("*").order("created_at", { ascending: false }).limit(100),
      context.supabase.from("payments").select("*").order("created_at", { ascending: false }).limit(100),
    ]);
    const failure = [profile, orders, invoices, payments].find((result) => result.error);
    if (failure?.error) throw new Error("Your account data could not be loaded");
    return {
      profile: profile.data,
      orders: orders.data ?? [],
      invoices: invoices.data ?? [],
      payments: payments.data ?? [],
      email: typeof context.claims["email"] === "string" ? context.claims["email"] : "",
    };
  });
