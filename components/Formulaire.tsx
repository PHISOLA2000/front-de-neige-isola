"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

export type Etat = { erreur?: string; succes?: string } | null;

function Envoyer({ libelle }: { libelle: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="bouton" disabled={pending}>
      {pending ? "Un instant…" : libelle}
    </button>
  );
}

/** Formulaire relié à une action serveur, avec affichage des erreurs et des confirmations. */
export function Formulaire({
  action,
  libelle,
  children,
  className = "space-y-4",
}: {
  action: (etat: Etat, form: FormData) => Promise<Etat>;
  libelle: string;
  children: React.ReactNode;
  className?: string;
}) {
  const [etat, formAction] = useActionState(action, null);
  return (
    <form action={formAction} className={className}>
      {children}
      {etat?.erreur && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {etat.erreur}
        </p>
      )}
      {etat?.succes && (
        <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {etat.succes}
        </p>
      )}
      <Envoyer libelle={libelle} />
    </form>
  );
}
