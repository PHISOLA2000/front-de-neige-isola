"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { Etat } from "@/components/Formulaire";

export async function seConnecter(_: Etat, form: FormData): Promise<Etat> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { erreur: "Saisissez votre e-mail et votre mot de passe." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { erreur: "E-mail ou mot de passe incorrect." };
  redirect("/");
}

export async function demanderNouveauMotDePasse(_: Etat, form: FormData): Promise<Etat> {
  const email = String(form.get("email") ?? "").trim();
  if (!email) return { erreur: "Saisissez votre e-mail." };
  const h = await headers();
  const origine =
    process.env.NEXT_PUBLIC_SITE_URL ??
    `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origine}/auth/callback?next=/compte`,
  });
  // Même réponse que le compte existe ou non, pour ne rien révéler.
  return {
    succes:
      "Si un compte existe pour cette adresse, un e-mail vient de partir avec un lien pour choisir un nouveau mot de passe.",
  };
}
