import { Formulaire, type Etat } from "@/components/Formulaire";
import { STATUTS, TYPES_TRAVAUX } from "@/lib/libelles";

export type Fiche = {
  type?: string;
  statut?: string;
  titre?: string;
  annee?: number | null;
  entreprise?: string | null;
  maitre_oeuvre?: string | null;
  cout_total?: number | null;
  cout_par_lot?: number | null;
  aides?: string | null;
  satisfaction?: number | null;
  description?: string | null;
  conseils?: string | null;
};

export function FormulaireFiche({
  action,
  fiche = {},
  copros,
  coproChoisie,
}: {
  action: (etat: Etat, form: FormData) => Promise<Etat>;
  fiche?: Fiche;
  /** Liste proposée à l'administrateur lors d'une création. */
  copros?: { id: string; nom: string }[];
  coproChoisie?: string;
}) {
  return (
    <Formulaire action={action} libelle="Enregistrer la fiche">
      {copros && (
        <label className="etiquette">
          Copropriété
          <select name="copropriete_id" defaultValue={coproChoisie ?? ""} required className="champ">
            <option value="" disabled>
              Choisir…
            </option>
            {copros.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nom}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="etiquette">
        Titre
        <input name="titre" required defaultValue={fiche.titre ?? ""} placeholder="Ex. Réfection de la toiture terrasse" className="champ" />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="etiquette">
          Type de travaux
          <select name="type" defaultValue={fiche.type ?? "toiture"} className="champ">
            {Object.entries(TYPES_TRAVAUX).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="etiquette">
          Avancement
          <select name="statut" defaultValue={fiche.statut ?? "projet"} className="champ">
            {Object.entries(STATUTS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="etiquette">
          Année
          <input name="annee" type="number" min="1970" max="2100" defaultValue={fiche.annee ?? ""} className="champ" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="etiquette">
          Entreprise
          <input name="entreprise" defaultValue={fiche.entreprise ?? ""} className="champ" />
        </label>
        <label className="etiquette">
          Maître d&apos;œuvre ou bureau d&apos;études
          <input name="maitre_oeuvre" defaultValue={fiche.maitre_oeuvre ?? ""} className="champ" />
        </label>
        <label className="etiquette">
          Coût total TTC (€)
          <input name="cout_total" inputMode="decimal" defaultValue={fiche.cout_total ?? ""} className="champ" />
        </label>
        <label className="etiquette">
          Coût moyen par lot (€)
          <input name="cout_par_lot" inputMode="decimal" defaultValue={fiche.cout_par_lot ?? ""} className="champ" />
        </label>
      </div>
      <label className="etiquette">
        Aides obtenues ou demandées
        <input name="aides" defaultValue={fiche.aides ?? ""} placeholder="MaPrimeRénov' Copropriété, CEE, aides locales…" className="champ" />
      </label>
      <label className="etiquette">
        Description des travaux
        <textarea name="description" rows={4} defaultValue={fiche.description ?? ""} className="champ" />
      </label>
      <label className="etiquette">
        Conseils et pièges à éviter
        <textarea name="conseils" rows={3} defaultValue={fiche.conseils ?? ""} className="champ" />
      </label>
      <label className="etiquette sm:w-64">
        Satisfaction
        <select name="satisfaction" defaultValue={fiche.satisfaction ?? ""} className="champ">
          <option value="">Sans avis</option>
          <option value="5">5 · Très satisfait</option>
          <option value="4">4 · Satisfait</option>
          <option value="3">3 · Mitigé</option>
          <option value="2">2 · Déçu</option>
          <option value="1">1 · Très déçu</option>
        </select>
      </label>
      <p className="text-xs text-slate-500">
        N&apos;indiquez aucun nom de copropriétaire ni information personnelle dans la fiche.
      </p>
    </Formulaire>
  );
}
