import Link from "next/link";
import { notFound } from "next/navigation";
import { exigerProfil, peutModifier } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { COULEURS_STATUT, STATUTS, TYPES_TRAVAUX, euros } from "@/lib/libelles";

export default async function Fiche({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profil = await exigerProfil();
  const supabase = await createClient();
  const { data: t } = await supabase
    .from("travaux")
    .select("*, coproprietes(id, nom), profils(nom)")
    .eq("id", id)
    .maybeSingle();
  if (!t) notFound();
  const copro = t.coproprietes as { id: string; nom: string };
  const auteur = t.profils as { nom: string | null } | null;

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/travaux" className="text-sm text-sky-700 hover:underline">
            ← Toutes les fiches
          </Link>
          <h1 className="mt-1 text-2xl font-bold">{t.titre}</h1>
          <p className="mt-1 text-slate-600">
            <Link href={`/coproprietes/${copro.id}`} className="text-sky-700 hover:underline">
              {copro.nom}
            </Link>{" "}
            · {TYPES_TRAVAUX[t.type]}
            {t.annee ? ` · ${t.annee}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-sm font-medium ${COULEURS_STATUT[t.statut]}`}>
            {STATUTS[t.statut]}
          </span>
          {peutModifier(profil, copro.id) && (
            <Link href={`/travaux/${id}/modifier`} className="bouton-secondaire">
              Modifier
            </Link>
          )}
        </div>
      </div>

      <section className="carte grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <Ligne titre="Coût total TTC" valeur={euros(t.cout_total)} />
        <Ligne titre="Coût moyen par lot" valeur={euros(t.cout_par_lot)} />
        <Ligne titre="Entreprise" valeur={t.entreprise ?? "—"} />
        <Ligne titre="Maître d'œuvre ou bureau d'études" valeur={t.maitre_oeuvre ?? "—"} />
        <Ligne titre="Aides" valeur={t.aides ?? "—"} />
        <Ligne
          titre="Satisfaction"
          valeur={t.satisfaction ? `${"★".repeat(t.satisfaction)}${"☆".repeat(5 - t.satisfaction)}` : "Sans avis"}
        />
      </section>

      {t.description && (
        <section className="carte">
          <h2 className="mb-2 font-semibold">Description</h2>
          <p className="whitespace-pre-wrap text-sm text-slate-700">{t.description}</p>
        </section>
      )}
      {t.conseils && (
        <section className="carte border-amber-200 bg-amber-50">
          <h2 className="mb-2 font-semibold">Conseils et pièges à éviter</h2>
          <p className="whitespace-pre-wrap text-sm text-slate-800">{t.conseils}</p>
        </section>
      )}
      <p className="text-xs text-slate-500">
        Fiche mise à jour le {new Date(t.maj_le).toLocaleDateString("fr-FR")}
        {auteur?.nom ? `, créée par ${auteur.nom}` : ""}.
      </p>
    </article>
  );
}

function Ligne({ titre, valeur }: { titre: string; valeur: string }) {
  return (
    <div>
      <dt className="text-slate-500">{titre}</dt>
      <dd className="font-medium">{valeur}</dd>
    </div>
  );
}
