import Link from "next/link";
import { exigerProfil } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export default async function Coproprietes() {
  const profil = await exigerProfil();
  const supabase = await createClient();
  const { data: copros } = await supabase
    .from("coproprietes")
    .select("id, nom, nb_lots, syndic, dpe, travaux(count), profils(count)")
    .order("nom");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Copropriétés du Front de neige</h1>
        <p className="mt-1 text-slate-600">
          Chaque conseil syndical tient à jour la fiche de son immeuble.
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(copros ?? []).map((c) => {
          const nbTravaux = (c.travaux as unknown as { count: number }[])?.[0]?.count ?? 0;
          const nbMembres = (c.profils as unknown as { count: number }[])?.[0]?.count ?? 0;
          return (
            <li key={c.id}>
              <Link href={`/coproprietes/${c.id}`} className="carte block h-full hover:border-sky-300">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold">{c.nom}</h2>
                  {profil.copropriete_id === c.id && (
                    <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800">
                      Ma copropriété
                    </span>
                  )}
                </div>
                <dl className="mt-2 space-y-1 text-sm text-slate-600">
                  <div>Syndic : {c.syndic ?? "non renseigné"}</div>
                  <div>
                    {c.nb_lots ? `${c.nb_lots} lots` : "Nombre de lots non renseigné"}
                    {c.dpe ? ` · DPE ${c.dpe}` : ""}
                  </div>
                  <div>
                    {nbTravaux} fiche{nbTravaux > 1 ? "s" : ""} travaux · {nbMembres} membre
                    {nbMembres > 1 ? "s" : ""} inscrit{nbMembres > 1 ? "s" : ""}
                  </div>
                </dl>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
