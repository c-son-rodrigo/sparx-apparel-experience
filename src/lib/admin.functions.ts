import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

type AdminContext = { supabase: SupabaseClient<Database>; userId: string };

async function assertAdmin(context: AdminContext) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || data !== true) throw new Error("Admin access required");
}

const id = z.string().uuid();
const optionalId = z.string().uuid().optional();
const cleanText = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) => z.string().trim().max(max).nullable();
const httpsOrEmpty = z.string().trim().max(1000).refine(
  (value) => value === "" || (value.startsWith("https://") && URL.canParse(value)),
  "Use a complete https:// URL",
);

export const getAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const [
      quotes,
      messages,
      products,
      orders,
      invoices,
      payments,
      profiles,
      roles,
      content,
      subscribers,
    ] = await Promise.all([
      context.supabase.from("quote_requests").select("*").order("created_at", { ascending: false }).limit(200),
      context.supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200),
      context.supabase.from("products").select("*").order("sort_order").order("id").limit(200),
      context.supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200),
      context.supabase.from("invoices").select("*").order("created_at", { ascending: false }).limit(200),
      context.supabase.from("payments").select("*").order("created_at", { ascending: false }).limit(200),
      context.supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(200),
      context.supabase.from("user_roles").select("*").limit(500),
      context.supabase.from("site_content").select("*").order("key"),
      context.supabase.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }).limit(200),
    ]);
    const failure = [quotes, messages, products, orders, invoices, payments, profiles, roles, content, subscribers]
      .find((result) => result.error);
    if (failure?.error) throw new Error("The dashboard data could not be loaded");
    return {
      quotes: quotes.data ?? [],
      messages: messages.data ?? [],
      products: products.data ?? [],
      orders: orders.data ?? [],
      invoices: invoices.data ?? [],
      payments: payments.data ?? [],
      profiles: profiles.data ?? [],
      roles: roles.data ?? [],
      content: content.data ?? [],
      subscribers: subscribers.data ?? [],
    };
  });

export const updateQuoteStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({
    id,
    status: z.enum(["new", "reviewing", "quoted", "archived"]),
  }).parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("quote_requests").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error("The enquiry status could not be updated");
    return { ok: true };
  });

export const getQuoteAttachment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ path: z.string().trim().min(1).max(1000) }).parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { data: signed, error } = await context.supabase.storage.from("quote-files").createSignedUrl(data.path, 60, {
      download: data.path.split("/").at(-1) ?? "quote-attachment",
    });
    if (error) throw new Error("The attachment could not be prepared");
    return { url: signed.signedUrl };
  });

export const deleteContactMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id }).parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("contact_messages").delete().eq("id", data.id);
    if (error) throw new Error("The message could not be deleted");
    return { ok: true };
  });

const productInput = z.object({
  id: optionalId,
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(140).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by hyphens"),
  category: z.string().trim().min(1).max(60),
  description: z.string().trim().min(1).max(2000),
  sizes: z.array(z.string().trim().min(1).max(40)).max(30),
  colours: z.array(z.string().trim().min(1).max(60)).max(30),
  images: z.array(httpsOrEmpty).min(1).max(8).refine((items) => items.every(Boolean), "Image URLs are required"),
  active: z.boolean(),
  sort_order: z.number().int().min(0).max(10000),
});

export const saveProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => productInput.parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { id: productId, ...values } = data;
    const result = productId
      ? await context.supabase.from("products").update(values).eq("id", productId).select("id").single()
      : await context.supabase.from("products").insert(values).select("id").single();
    if (result.error) throw new Error("The product could not be saved. Check that its URL slug is unique.");
    return { id: result.data.id };
  });

const orderInput = z.object({
  id: optionalId,
  client_id: id,
  reference: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(180),
  status: z.enum(["confirmed", "in_production", "quality_check", "ready", "delivered", "cancelled"]),
  progress: z.number().int().min(0).max(100),
});

export const saveOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => orderInput.parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { id: orderId, ...values } = data;
    const result = orderId
      ? await context.supabase.from("orders").update(values).eq("id", orderId).select("id").single()
      : await context.supabase.from("orders").insert(values).select("id").single();
    if (result.error) throw new Error("The order could not be saved");
    return { id: result.data.id };
  });

const invoiceInput = z.object({
  id: optionalId,
  client_id: id,
  order_id: z.string().uuid().nullable(),
  number: z.string().trim().min(1).max(80),
  amount: z.number().positive().max(9999999999),
  amount_paid: z.number().min(0).max(9999999999),
  currency: z.enum(["LKR", "USD", "EUR", "GBP"]),
  status: z.enum(["unpaid", "partial", "paid", "overdue", "cancelled"]),
  due_date: z.string().date().nullable(),
}).refine((value) => value.amount_paid <= value.amount, {
  message: "Amount paid cannot exceed the invoice total",
  path: ["amount_paid"],
});

export const saveInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => invoiceInput.parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { id: invoiceId, ...values } = data;
    const result = invoiceId
      ? await context.supabase.from("invoices").update(values).eq("id", invoiceId).select("id").single()
      : await context.supabase.from("invoices").insert(values).select("id").single();
    if (result.error) throw new Error("The invoice could not be saved. Check that its number is unique and the order exists.");
    return { id: result.data.id };
  });

export const saveClientProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({
    id,
    full_name: optionalText(120),
    company: optionalText(160),
  }).parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("profiles").update({
      full_name: data.full_name,
      company: data.company,
      updated_at: new Date().toISOString(),
    }).eq("id", data.id);
    if (error) throw new Error("The client profile could not be saved");
    return { ok: true };
  });

const contentInput = z.object({
  key: z.enum(["contact_email", "contact_phone", "factory_address", "map_url", "linkedin_url", "instagram_url", "facebook_url"]),
  value: cleanText(1000),
}).superRefine((value, ctx) => {
  if (["map_url", "linkedin_url", "instagram_url", "facebook_url"].includes(value.key)) {
    const parsed = httpsOrEmpty.safeParse(value.value);
    if (!parsed.success) ctx.addIssue({ code: "custom", message: "Use a complete https:// URL" });
  }
  if (value.key === "contact_email" && value.value !== "" && !z.string().email().safeParse(value.value).success) {
    ctx.addIssue({ code: "custom", message: "Enter a valid email address" });
  }
});

export const saveSiteContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => contentInput.parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("site_content").update({
      value: data.value,
      updated_at: new Date().toISOString(),
    }).eq("key", data.key);
    if (error) throw new Error("The site detail could not be saved");
    return { ok: true };
  });
