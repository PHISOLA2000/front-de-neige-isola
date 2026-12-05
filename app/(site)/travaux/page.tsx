import Link from "next/link";
import { exigerProfil } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { COULEURS_STATUT, STATUTS, TYPES_TRAVAUX, euros } from "@/lib/libelles";

export default async function Travaux({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  await exigerProfil();
  const { type } = await searchParams;
  const filtre = type && type in TYPES_TRAVAUX ? type : null;
  const supabase = await createClient();
  let requete = supabase
    .from("travaux")
    .select("id, titre, type, statut, annee, entreprise, cout_total, cout_par_lot, coproprietes(nom)")
    .order("annee", { ascending: false, nullsFirst: false })
    .order("maj_le", { ascending: false });
  if (filtre) requete = requete.eq("type", filtre);
  const { data: travaux } = await requete;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Fiches travaux</h1>
          <p className="mt-1 text-slate-600">Ce que chaque copropriété a fait, à quel coût, avec quel résultat.</p>
        </div>
        <Link href="/travaux/nouveau" className="bouton">
          Ajouter une fiche
        </Link>
      </div>

      <nav className="flex flex-wrap gap-2 text-sm">
        <Puce href="/travaux" actif={!filtre} libelle="Tous" />
        {Object.entries(TYPES_TRAVAUX).map(([v, l]) => (
          <Puce key={v} href={`/travaux?type=${v}`} actif={filtre === v} libelle={l} />
        ))}
      </nav>

      {travaux && travaux.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {travaux.map((t) => {
            const copro = t.coproprietes as unknown as { nom: string } | null;
            return (
              <li key={t.id}>
                <Link href={`/travaux/${t.id}`} className="carte block h-full hover:border-sky-300">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold">{t.titre}</h2>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${COULEURS_STATUT[t.statut]}`}>
                      {STATUTS[t.statut]}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {copro?.nom} · {TYPES_TRAVAUX[t.type]}
                    {t.annee ? ` · ${t.annee}` : ""}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">
                    {t.cout_total ? `${euros(t.cout_total)} au total` : "Coût non renseigné"}
                    {t.cout_par_lot ? ` · ${euros(t.cout_par_lot)} par lot` : ""}
                  </p>
                  {t.entreprise && <p className="text-sm text-slate-600">Entreprise : {t.entreprise}</p>}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="carte text-sm text-slate-600">Aucune fiche dans cette catégorie pour l&apos;instant.</p>
      )}
    </div>
  );
}

function Puce({ href, actif, libelle }: { href: string; actif: boolean; libelle: string }) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-3 py-1 ${
        actif ? "border-sky-700 bg-sky-700 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-sky-400"
      }`}
    >
      {libelle}
    </Link>
  );
}
