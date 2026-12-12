import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Field, TextInput } from "@/components/site/fields";
import { pillClass } from "@/components/site/PillButton";
import { pageHead } from "@/components/site/Page";

export const Route = createFileRoute("/reset-password")({ head: () => pageHead("Reset password", "Choose a new password."), component: Page });

function Page() {
  const [pw, setPw] = useState(""); const nav = useNavigate();
  return (
    <section className="container-site grid min-h-screen place-items-center pt-24">
      <form onSubmit={async (e) => { e.preventDefault(); const { error } = await supabase.auth.updateUser({ password: pw }); if (error) { toast.error(error.message); return; } toast.success("Password updated"); void nav({ to: "/portal" }); }} className="w-full max-w-md space-y-4 rounded-[var(--radius-panel)] bg-soft p-8">
        <h1 className="text-3xl font-bold">Set a new password</h1>
        <Field id="r-pw" label="New password"><TextInput id="r-pw" type="password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
        <button className={pillClass("red", "w-full")}>Update password</button>
      </form>
    </section>
  );
}
