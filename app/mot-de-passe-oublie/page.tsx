import Link from "next/link";
import { Formulaire } from "@/components/Formulaire";
import { demanderNouveauMotDePasse } from "../connexion/actions";

export default function MotDePasseOublie() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <div className="carte">
        <h1 className="mb-1 text-lg font-semibold">Mot de passe oublié</h1>
        <p className="mb-4 text-sm text-slate-600">
          Indiquez votre adresse e-mail. Vous recevrez un lien pour choisir un nouveau mot de passe.
        </p>
        <Formulaire action={demanderNouveauMotDePasse} libelle="Recevoir le lien">
          <label className="etiquette">
            Adresse e-mail
            <input name="email" type="email" autoComplete="email" required className="champ" />
          </label>
        </Formulaire>
        <p className="mt-4 text-sm">
          <Link href="/connexion" className="text-sky-700 hover:underline">
            Retour à la connexion
          </Link>
        </p>
      </div>
    </main>
  );
}
