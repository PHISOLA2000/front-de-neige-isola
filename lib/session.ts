import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export type Profil = {
  id: string;
  email: string;
  nom: string | null;
  telephone: string | null;
  fonction: string | null;
  copropriete_id: string | null;
  role: "admin" | "membre";
  actif: boolean;
  charte_acceptee_le: string | null;
};

/** Profil du visiteur connecté, ou redirection vers la page de connexion. */
export const exigerProfil = cache(async (): Promise<Profil> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data: profil } = await supabase
    .from("profils")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  if (!profil || !profil.actif) redirect("/connexion?motif=inactif");
  return profil as Profil;
});

export function peutModifier(profil: Profil, coproprieteId: string) {
  return profil.role === "admin" || profil.copropriete_id === coproprieteId;
}
