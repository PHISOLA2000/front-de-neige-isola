import Link from "next/link";
import { exigerProfil } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { COULEURS_STATUT, STATUTS, TYPES_TRAVAUX } from "@/lib/libelles";

const A_VENIR = [
  "Bibliothèque de documents",
  "Entreprises et maîtres d'œuvre",
  "Aides et financement",
  "Projets communs",
  "Agenda et discussions",
];

export default async function Accueil() {
  const profil = await exigerProfil();
  const supabase = await createClient();
  const [{ count: nbCopros }, { count: nbTravaux }, { data: recents }] = await Promise.all([
    supabase.from("coproprietes").select("*", { count: "exact", head: true }),
    supabase.from("travaux").select("*", { count: "exact", head: true }),
    supabase
      .from("travaux")
      .select("id, titre, type, statut, annee, coproprietes(nom)")
      .order("maj_le", { ascending: false })
      .limit(5),
  ]);

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-bold">Bonjour{profil.nom ? ` ${profil.nom}` : ""}</h1>
        <p className="mt-1 text-slate-600">
          Partageons nos expériences de rénovation énergétique entre copropriétés du Front de neige.
        </p>
      </section>

      {!profil.charte_acceptee_le && (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Pensez à compléter votre profil et à accepter la charte d&apos;usage sur la page{" "}
          <Link href="/compte" className="font-semibold underline">
            Mon compte
          </Link>
          .
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <Link href="/coproprietes" className="carte hover:border-sky-300">
          <p className="text-3xl font-bold text-sky-700">{nbCopros ?? 0}</p>
          <p className="font-semibold">Copropriétés</p>
          <p className="text-sm text-slate-600">Annuaire, syndics et contacts des conseils syndicaux.</p>
        </Link>
        <Link href="/travaux" className="carte hover:border-sky-300">
          <p className="text-3xl font-bold text-sky-700">{nbTravaux ?? 0}</p>
          <p className="font-semibold">Fiches travaux</p>
          <p className="text-sm text-slate-600">Toiture, façades, isolation, chauffage : coûts et retours.</p>
        </Link>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Dernières fiches travaux</h2>
          <Link href="/travaux/nouveau" className="bouton">
            Ajouter une fiche
          </Link>
        </div>
        {recents && recents.length > 0 ? (
          <ul className="carte divide-y divide-slate-100 !p-0">
            {recents.map((t) => {
              const copro = t.coproprietes as unknown as { nom: string } | null;
              return (
                <li key={t.id}>
                  <Link href={`/travaux/${t.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 hover:bg-slate-50">
                    <span className="font-medium">{t.titre}</span>
                    <span className="text-sm text-slate-500">
                      {copro?.nom} · {TYPES_TRAVAUX[t.type]}
                      {t.annee ? ` · ${t.annee}` : ""}
                    </span>
                    <span className={`ml-auto rounded-full px-2 py-0.5 text-xs font-medium ${COULEURS_STATUT[t.statut]}`}>
                      {STATUTS[t.statut]}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="carte text-sm text-slate-600">
            Aucune fiche pour l&apos;instant. Ajoutez la première pour votre copropriété.
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Rubriques à venir</h2>
        <ul className="flex flex-wrap gap-2">
          {A_VENIR.map((r) => (
            <li key={r} className="rounded-full border border-dashed border-slate-300 px-3 py-1 text-sm text-slate-500">
              {r}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
