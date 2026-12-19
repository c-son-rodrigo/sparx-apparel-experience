import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { pageHead } from "@/components/site/Page";
import { pillClass } from "@/components/site/PillButton";

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: z.object({ tab: z.string().optional() }),
  beforeLoad: async ({ context }) => {
    const { data, error } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    return { isAdmin: !error && data === true };
  },
  head: () => ({ ...pageHead("Admin Dashboard", "Secure Sparx Apparels administration."), meta: [...pageHead("Admin Dashboard", "Secure Sparx Apparels administration.").meta, { name: "robots", content: "noindex, nofollow" }] }),
  component: Page,
});

function Page() {
  const { isAdmin } = Route.useRouteContext();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  if (!isAdmin) return <section className="grid min-h-screen place-items-center bg-soft px-5"><div className="max-w-md rounded-[var(--radius-card)] bg-background p-8 text-center"><h1 className="text-3xl font-bold">Admin access required</h1><p className="mt-4 text-muted-foreground">This account does not have permission to manage Sparx Apparels.</p><Link to="/portal" className={pillClass("navy", "mt-6")}>Go to client portal</Link></div></section>;
  return <AdminDashboard tab={tab ?? "overview"} onTab={(value) => void navigate({ search: { tab: value } })} />;
}
