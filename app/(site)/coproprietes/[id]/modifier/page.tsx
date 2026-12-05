import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Formulaire } from "@/components/Formulaire";
import { exigerProfil, peutModifier } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { enregistrerCopropriete } from "../../../actions";

export default async function ModifierCopropriete({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profil = await exigerProfil();
  if (!peutModifier(profil, id)) redirect(`/coproprietes/${id}`);
  const supabase = await createClient();
  const { data: c } = await supabase.from("coproprietes").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link href={`/coproprietes/${id}`} className="text-sm text-sky-700 hover:underline">
          ← Retour à la fiche
        </Link>
        <h1 className="mt-1 text-2xl font-bold">Modifier {c.nom}</h1>
      </div>
      <div className="carte">
        <Formulaire action={enregistrerCopropriete.bind(null, id)} libelle="Enregistrer">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="etiquette">
              Syndic
              <input name="syndic" defaultValue={c.syndic ?? ""} className="champ" />
            </label>
            <label className="etiquette">
              Nombre de lots
              <input name="nb_lots" type="number" min="0" defaultValue={c.nb_lots ?? ""} className="champ" />
            </label>
            <label className="etiquette">
              Année de construction
              <input name="annee_construction" type="number" min="1900" max="2100" defaultValue={c.annee_construction ?? ""} className="champ" />
            </label>
            <label className="etiquette">
              Classe DPE collectif
              <select name="dpe" defaultValue={c.dpe ?? ""} className="champ">
                <option value="">Non renseigné</option>
                {["A", "B", "C", "D", "E", "F", "G"].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="etiquette">
            Chauffage (collectif ou individuel, énergie)
            <input name="chauffage" defaultValue={c.chauffage ?? ""} className="champ" />
          </label>
          <label className="etiquette">
            Notes
            <textarea name="notes" rows={4} defaultValue={c.notes ?? ""} className="champ" />
          </label>
        </Formulaire>
      </div>
    </div>
  );
}
