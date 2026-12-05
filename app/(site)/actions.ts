"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import type { Etat } from "@/components/Formulaire";
import { exigerProfil } from "@/lib/session";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { STATUTS, TYPES_TRAVAUX, nombre, texte } from "@/lib/libelles";

const REFUS = "Vous n'avez pas le droit de modifier cet élément.";

// ---------- Copropriétés ------------------------------------------------

export async function enregistrerCopropriete(id: string, _: Etat, form: FormData): Promise<Etat> {
  await exigerProfil();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("coproprietes")
    .update({
      nb_lots: nombre(form, "nb_lots"),
      syndic: texte(form, "syndic"),
      annee_construction: nombre(form, "annee_construction"),
      chauffage: texte(form, "chauffage"),
      dpe: texte(form, "dpe"),
      notes: texte(form, "notes"),
      maj_le: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id");
  if (error) return { erreur: "L'enregistrement a échoué. Vérifiez les valeurs saisies." };
  if (!data?.length) return { erreur: REFUS };
  revalidatePath("/coproprietes");
  redirect(`/coproprietes/${id}`);
}

// ---------- Fiches travaux ----------------------------------------------

function lireFiche(form: FormData) {
  const type = String(form.get("type") ?? "");
  const statut = String(form.get("statut") ?? "");
  const titre = texte(form, "titre");
  const satisfaction = nombre(form, "satisfaction");
  if (!titre) return { erreur: "Donnez un titre à la fiche." };
  if (!(type in TYPES_TRAVAUX) || !(statut in STATUTS)) return { erreur: "Type ou statut invalide." };
  return {
    fiche: {
      type,
      statut,
      titre,
      annee: nombre(form, "annee"),
      entreprise: texte(form, "entreprise"),
      maitre_oeuvre: texte(form, "maitre_oeuvre"),
      cout_total: nombre(form, "cout_total"),
      cout_par_lot: nombre(form, "cout_par_lot"),
      aides: texte(form, "aides"),
      satisfaction: satisfaction && satisfaction >= 1 && satisfaction <= 5 ? satisfaction : null,
      description: texte(form, "description"),
      conseils: texte(form, "conseils"),
    },
  };
}

export async function creerFiche(_: Etat, form: FormData): Promise<Etat> {
  const profil = await exigerProfil();
  const lu = lireFiche(form);
  if (!lu.fiche) return { erreur: lu.erreur };
  const copropriete_id =
    profil.role === "admin" ? String(form.get("copropriete_id") ?? "") : profil.copropriete_id;
  if (!copropriete_id) return { erreur: "Choisissez la copropriété concernée." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("travaux")
    .insert({ ...lu.fiche, copropriete_id, auteur_id: profil.id })
    .select("id")
    .single();
  if (error || !data) return { erreur: "L'enregistrement a échoué. Vérifiez les valeurs saisies." };
  revalidatePath("/travaux");
  redirect(`/travaux/${data.id}`);
}

export async function modifierFiche(id: string, _: Etat, form: FormData): Promise<Etat> {
  await exigerProfil();
  const lu = lireFiche(form);
  if (!lu.fiche) return { erreur: lu.erreur };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("travaux")
    .update({ ...lu.fiche, maj_le: new Date().toISOString() })
    .eq("id", id)
    .select("id");
  if (error) return { erreur: "L'enregistrement a échoué. Vérifiez les valeurs saisies." };
  if (!data?.length) return { erreur: REFUS };
  revalidatePath("/travaux");
  redirect(`/travaux/${id}`);
}

export async function supprimerFiche(id: string, _: Etat, form: FormData): Promise<Etat> {
  await exigerProfil();
  if (form.get("confirmer") !== "on") return { erreur: "Cochez la case pour confirmer la suppression." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("travaux").delete().eq("id", id).select("id");
  if (error || !data?.length) return { erreur: REFUS };
  revalidatePath("/travaux");
  redirect("/travaux");
}

// ---------- Mon compte ----------------------------------------------------

export async function enregistrerCompte(_: Etat, form: FormData): Promise<Etat> {
  const profil = await exigerProfil();
  const supabase = await createClient();
  const motDePasse = String(form.get("mot_de_passe") ?? "");
  if (motDePasse) {
    if (motDePasse.length < 10)
      return { erreur: "Le mot de passe doit compter au moins 10 caractères." };
    if (motDePasse !== String(form.get("confirmation") ?? ""))
      return { erreur: "Les deux mots de passe ne sont pas identiques." };
    const { error } = await supabase.auth.updateUser({ password: motDePasse });
    if (error) return { erreur: "Ce mot de passe n'a pas été accepté. Essayez-en un autre." };
  }
  const charte = form.get("charte") === "on";
  if (!profil.charte_acceptee_le && !charte)
    return { erreur: "Merci d'accepter la charte d'usage pour continuer." };
  const { error } = await supabase
    .from("profils")
    .update({
      nom: texte(form, "nom"),
      telephone: texte(form, "telephone"),
      fonction: texte(form, "fonction"),
      charte_acceptee_le: profil.charte_acceptee_le ?? new Date().toISOString(),
    })
    .eq("id", profil.id);
  if (error) return { erreur: "L'enregistrement a échoué." };
  revalidatePath("/", "layout");
  return { succes: "Vos informations sont enregistrées." };
}

// ---------- Membres (administrateur) --------------------------------------

async function exigerAdmin() {
  const profil = await exigerProfil();
  if (profil.role !== "admin") throw new Error("Réservé à l'administrateur");
  return profil;
}

export async function inviterMembre(_: Etat, form: FormData): Promise<Etat> {
  await exigerAdmin();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const copropriete_id = String(form.get("copropriete_id") ?? "");
  if (!email || !copropriete_id) return { erreur: "Indiquez l'e-mail et la copropriété." };
  const h = await headers();
  const origine =
    process.env.NEXT_PUBLIC_SITE_URL ??
    `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return { erreur: "La clé secrète Supabase n'est pas configurée sur l'hébergement." };
  }
  const { error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { nom: texte(form, "nom"), fonction: texte(form, "fonction"), copropriete_id },
    redirectTo: `${origine}/auth/invitation`,
  });
  if (error) {
    if (/already|registered|exists/i.test(error.message))
      return { erreur: "Un compte existe déjà pour cette adresse." };
    if (/rate|limit/i.test(error.message))
      return { erreur: "Trop d'e-mails envoyés en peu de temps. Réessayez dans une heure." };
    return { erreur: `L'invitation n'a pas pu partir (${error.message}).` };
  }
  revalidatePath("/membres");
  return { succes: `Invitation envoyée à ${email}.` };
}

export async function modifierMembre(id: string, _: Etat, form: FormData): Promise<Etat> {
  const moi = await exigerAdmin();
  const actif = form.get("actif") === "on";
  const role = form.get("role") === "admin" ? "admin" : "membre";
  if (id === moi.id && (!actif || role !== "admin"))
    return { erreur: "Vous ne pouvez pas retirer vos propres droits d'administrateur." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("profils")
    .update({
      actif,
      role,
      copropriete_id: String(form.get("copropriete_id") ?? "") || null,
    })
    .eq("id", id);
  if (error) return { erreur: "La modification a échoué." };
  revalidatePath("/membres");
  return { succes: "Modifié." };
}

export async function supprimerMembre(id: string, _: Etat, form: FormData): Promise<Etat> {
  const moi = await exigerAdmin();
  if (id === moi.id) return { erreur: "Vous ne pouvez pas supprimer votre propre compte ici." };
  if (form.get("confirmer") !== "on") return { erreur: "Cochez la case pour confirmer." };
  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return { erreur: "La clé secrète Supabase n'est pas configurée sur l'hébergement." };
  }
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return { erreur: "La suppression a échoué." };
  revalidatePath("/membres");
  return { succes: "Compte et données personnelles supprimés." };
}
