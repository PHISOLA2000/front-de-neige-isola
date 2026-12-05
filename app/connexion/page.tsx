import Link from "next/link";
import { Formulaire } from "@/components/Formulaire";
import { Logo } from "@/components/Logo";
import { estConfigure } from "@/lib/supabase/env";
import { seConnecter } from "./actions";

export default async function Connexion({
  searchParams,
}: {
  searchParams: Promise<{ motif?: string }>;
}) {
  const { motif } = await searchParams;
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <Logo className="h-11 w-11" />
        <div>
          <h1 className="text-xl font-bold">Front de neige · Isola 2000</h1>
          <p className="text-sm text-slate-600">Rénovation énergétique des copropriétés</p>
        </div>
      </div>
      <div className="carte">
        <h2 className="mb-1 text-lg font-semibold">Connexion</h2>
        <p className="mb-4 text-sm text-slate-600">
          Espace réservé aux conseils syndicaux, accessible sur invitation.
        </p>
        {!estConfigure && (
          <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Le site n&apos;est pas encore relié à sa base de données.
          </p>
        )}
        {motif === "inactif" && (
          <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Votre compte n&apos;est pas actif. Contactez l&apos;administrateur du site.
          </p>
        )}
        {motif === "lien" && (
          <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Ce lien n&apos;est plus valable. Demandez-en un nouveau ci-dessous ou auprès de
            l&apos;administrateur.
          </p>
        )}
        <Formulaire action={seConnecter} libelle="Se connecter">
          <label className="etiquette">
            Adresse e-mail
            <input name="email" type="email" autoComplete="email" required className="champ" />
          </label>
          <label className="etiquette">
            Mot de passe
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="champ"
            />
          </label>
        </Formulaire>
        <p className="mt-4 text-sm">
          <Link href="/mot-de-passe-oublie" className="text-sky-700 hover:underline">
            Mot de passe oublié ?
          </Link>
        </p>
      </div>
    </main>
  );
}
