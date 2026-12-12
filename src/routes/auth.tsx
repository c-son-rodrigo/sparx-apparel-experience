import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Field, TextInput } from "@/components/site/fields";
import { pillClass } from "@/components/site/PillButton";
import { pageHead } from "@/components/site/Page";

export const Route = createFileRoute("/auth")({ head: () => pageHead("Sign in", "Sign in to the Sparx Client Portal."), component: Page });

function Page() {
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const r = mode === "in" ? await supabase.auth.signInWithPassword({ email, password: pw })
      : mode === "up" ? await supabase.auth.signUp({ email, password: pw, options: { emailRedirectTo: window.location.origin + "/portal" } })
      : await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/reset-password" });
    setBusy(false);
    if (r.error) { toast.error(r.error.message); return; }
    if (mode === "in") void nav({ to: "/portal" });
    else toast.success(mode === "up" ? "Check your email to confirm your account." : "Password reset email sent.");
  };
  return (
    <section className="container-site grid min-h-screen place-items-center pt-24">
      <form onSubmit={submit} className="glass-light w-full max-w-md space-y-4 rounded-[var(--radius-panel)] bg-soft p-8">
        <h1 className="text-3xl font-bold">{mode === "in" ? "Client sign in" : mode === "up" ? "Create account" : "Reset password"}</h1>
        <Field id="a-email" label="Email"><TextInput id="a-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        {mode !== "reset" && <Field id="a-pw" label="Password"><TextInput id="a-pw" type="password" required minLength={8} value={pw} onChange={(e) => setPw(e.target.value)} /></Field>}
        <button disabled={busy} className={pillClass("red", "w-full")}>{busy ? "Please wait…" : "Continue"}</button>
        <div className="flex justify-between text-sm text-muted-foreground">
          <button type="button" onClick={() => setMode(mode === "up" ? "in" : "up")}>{mode === "up" ? "Have an account? Sign in" : "Create an account"}</button>
          <button type="button" onClick={() => setMode("reset")}>Forgot password?</button>
        </div>
      </form>
    </section>
  );
}
