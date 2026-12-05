import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Formulaire } from "@/components/Formulaire";
import { FormulaireFiche } from "@/components/FormulaireFiche";
import { exigerProfil, peutModifier } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { modifierFiche, supprimerFiche } from "../../../actions";

export default async function ModifierFiche({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profil = await exigerProfil();
  const supabase = await createClient();
  const { data: t } = await supabase.from("travaux").select("*").eq("id", id).maybeSingle();
  if (!t) notFound();
  if (!peutModifier(profil, t.copropriete_id)) redirect(`/travaux/${id}`);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link href={`/travaux/${id}`} className="text-sm text-sky-700 hover:underline">
          ← Retour à la fiche
        </Link>
        <h1 className="mt-1 text-2xl font-bold">Modifier la fiche</h1>
      </div>
      <div className="carte">
        <FormulaireFiche action={modifierFiche.bind(null, id)} fiche={t} />
      </div>
      <div className="carte border-rose-200">
        <h2 className="mb-3 font-semibold text-rose-800">Supprimer cette fiche</h2>
        <Formulaire action={supprimerFiche.bind(null, id)} libelle="Supprimer définitivement">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="confirmer" /> Je confirme la suppression, elle est définitive.
          </label>
        </Formulaire>
      </div>
    </div>
  );
}
