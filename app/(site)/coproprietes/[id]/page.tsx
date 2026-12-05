import Link from "next/link";
import { notFound } from "next/navigation";
import { exigerProfil, peutModifier } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { COULEURS_STATUT, STATUTS, TYPES_TRAVAUX, euros } from "@/lib/libelles";

export default async function Copropriete({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profil = await exigerProfil();
  const supabase = await createClient();
  const [{ data: c }, { data: membres }, { data: travaux }] = await Promise.all([
    supabase.from("coproprietes").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("profils")
      .select("id, nom, email, telephone, fonction")
      .eq("copropriete_id", id)
      .eq("actif", true)
      .order("nom"),
    supabase
      .from("travaux")
      .select("id, titre, type, statut, annee, cout_total")
      .eq("copropriete_id", id)
      .order("annee", { ascending: false, nullsFirst: false }),
  ]);
  if (!c) notFound();
  const modifiable = peutModifier(profil, id);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/coproprietes" className="text-sm text-sky-700 hover:underline">
            ← Toutes les copropriétés
          </Link>
          <h1 className="mt-1 text-2xl font-bold">{c.nom}</h1>
        </div>
        {modifiable && (
          <Link href={`/coproprietes/${id}/modifier`} className="bouton-secondaire">
            Modifier la fiche
          </Link>
        )}
      </div>

      <section className="carte">
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <Ligne titre="Syndic" valeur={c.syndic} />
          <Ligne titre="Nombre de lots" valeur={c.nb_lots} />
          <Ligne titre="Année de construction" valeur={c.annee_construction} />
          <Ligne titre="Chauffage" valeur={c.chauffage} />
          <Ligne titre="Classe DPE collectif" valeur={c.dpe} />
        </dl>
        {c.notes && <p className="mt-4 whitespace-pre-wrap text-sm text-slate-700">{c.notes}</p>}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Contacts du conseil syndical</h2>
        {membres && membres.length > 0 ? (
          <ul className="carte divide-y divide-slate-100 !p-0 text-sm">
            {membres.map((m) => (
              <li key={m.id} className="flex flex-wrap gap-x-4 gap-y-1 px-5 py-3">
                <span className="font-medium">{m.nom ?? "Nom non renseigné"}</span>
                {m.fonction && <span className="text-slate-500">{m.fonction}</span>}
                <a href={`mailto:${m.email}`} className="text-sky-700 hover:underline">
                  {m.email}
                </a>
                {m.telephone && <span className="text-slate-600">{m.telephone}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="carte text-sm text-slate-600">Aucun membre inscrit pour cette copropriété.</p>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Travaux</h2>
          {modifiable && (
            <Link href={`/travaux/nouveau?copro=${id}`} className="bouton">
              Ajouter une fiche
            </Link>
          )}
        </div>
        {travaux && travaux.length > 0 ? (
          <ul className="carte divide-y divide-slate-100 !p-0">
            {travaux.map((t) => (
              <li key={t.id}>
                <Link href={`/travaux/${t.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 hover:bg-slate-50">
                  <span className="font-medium">{t.titre}</span>
                  <span className="text-sm text-slate-500">
                    {TYPES_TRAVAUX[t.type]}
                    {t.annee ? ` · ${t.annee}` : ""}
                    {t.cout_total ? ` · ${euros(t.cout_total)}` : ""}
                  </span>
                  <span className={`ml-auto rounded-full px-2 py-0.5 text-xs font-medium ${COULEURS_STATUT[t.statut]}`}>
                    {STATUTS[t.statut]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="carte text-sm text-slate-600">Aucune fiche travaux pour l&apos;instant.</p>
        )}
      </section>
    </div>
  );
}

function Ligne({ titre, valeur }: { titre: string; valeur: string | number | null }) {
  return (
    <div>
      <dt className="text-slate-500">{titre}</dt>
      <dd className="font-medium">{valeur ?? "Non renseigné"}</dd>
    </div>
  );
}
