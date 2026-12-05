import Link from "next/link";
import { FormulaireFiche } from "@/components/FormulaireFiche";
import { exigerProfil } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { creerFiche } from "../../actions";

export default async function NouvelleFiche({
  searchParams,
}: {
  searchParams: Promise<{ copro?: string }>;
}) {
  const profil = await exigerProfil();
  const { copro } = await searchParams;
  const supabase = await createClient();
  const { data: copros } = await supabase.from("coproprietes").select("id, nom").order("nom");
  const maCopro = copros?.find((c) => c.id === profil.copropriete_id);
  const estAdmin = profil.role === "admin";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link href="/travaux" className="text-sm text-sky-700 hover:underline">
          ← Toutes les fiches
        </Link>
        <h1 className="mt-1 text-2xl font-bold">Nouvelle fiche travaux</h1>
        {!estAdmin && maCopro && <p className="mt-1 text-slate-600">Pour la copropriété {maCopro.nom}.</p>}
      </div>
      {estAdmin || maCopro ? (
        <div className="carte">
          <FormulaireFiche
            action={creerFiche}
            copros={estAdmin ? (copros ?? []) : undefined}
            coproChoisie={copro ?? profil.copropriete_id ?? undefined}
          />
        </div>
      ) : (
        <p className="carte text-sm text-slate-600">
          Votre compte n&apos;est rattaché à aucune copropriété. Contactez l&apos;administrateur.
        </p>
      )}
    </div>
  );
}
