export const TYPES_TRAVAUX: Record<string, string> = {
  toiture: "Toiture",
  facades: "Façades",
  isolation: "Isolation",
  menuiseries: "Menuiseries et vitrages",
  chauffage: "Chauffage et eau chaude",
  ventilation: "Ventilation",
  ascenseurs: "Ascenseurs",
  parties_communes: "Parties communes",
  audit: "Audit, DPE, plan pluriannuel",
  autre: "Autre",
};

export const STATUTS: Record<string, string> = {
  projet: "En réflexion",
  etude: "À l'étude",
  vote: "Voté en AG",
  en_cours: "En cours",
  termine: "Terminé",
  abandonne: "Abandonné",
};

export const COULEURS_STATUT: Record<string, string> = {
  projet: "bg-slate-100 text-slate-700",
  etude: "bg-amber-100 text-amber-800",
  vote: "bg-sky-100 text-sky-800",
  en_cours: "bg-indigo-100 text-indigo-800",
  termine: "bg-emerald-100 text-emerald-800",
  abandonne: "bg-rose-100 text-rose-800",
};

export function euros(valeur: number | string | null | undefined) {
  if (valeur === null || valeur === undefined || valeur === "") return "—";
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Number(valeur));
}

export function texte(form: FormData, cle: string) {
  const v = String(form.get(cle) ?? "").trim();
  return v === "" ? null : v;
}

export function nombre(form: FormData, cle: string) {
  const v = String(form.get(cle) ?? "").replace(/\s/g, "").replace(",", ".");
  if (v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
