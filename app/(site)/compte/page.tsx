import Link from "next/link";
import { Formulaire } from "@/components/Formulaire";
import { exigerProfil } from "@/lib/session";
import { enregistrerCompte } from "../actions";

export default async function Compte({
  searchParams,
}: {
  searchParams: Promise<{ bienvenue?: string }>;
}) {
  const profil = await exigerProfil();
  const { bienvenue } = await searchParams;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{bienvenue ? "Bienvenue" : "Mon compte"}</h1>
        <p className="mt-1 text-slate-600">
          {bienvenue
            ? "Choisissez votre mot de passe et vérifiez vos coordonnées pour activer votre accès."
            : profil.email}
        </p>
      </div>
      <div className="carte">
        <Formulaire action={enregistrerCompte} libelle="Enregistrer">
          <label className="etiquette">
            Nom et prénom
            <input name="nom" defaultValue={profil.nom ?? ""} autoComplete="name" className="champ" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="etiquette">
              Fonction au conseil syndical
              <input name="fonction" defaultValue={profil.fonction ?? ""} className="champ" />
            </label>
            <label className="etiquette">
              Téléphone (facultatif)
              <input name="telephone" type="tel" defaultValue={profil.telephone ?? ""} autoComplete="tel" className="champ" />
            </label>
          </div>
          <p className="text-xs text-slate-500">
            Votre nom, votre e-mail et votre téléphone sont visibles des autres membres du site.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="etiquette">
              {bienvenue ? "Mot de passe" : "Nouveau mot de passe"}
              <input name="mot_de_passe" type="password" autoComplete="new-password" minLength={10} required={Boolean(bienvenue)} className="champ" />
            </label>
            <label className="etiquette">
              Confirmation
              <input name="confirmation" type="password" autoComplete="new-password" required={Boolean(bienvenue)} className="champ" />
            </label>
          </div>
          {!bienvenue && (
            <p className="text-xs text-slate-500">Laissez vide pour garder votre mot de passe actuel.</p>
          )}
          {profil.charte_acceptee_le ? (
            <p className="text-xs text-slate-500">
              <Link href="/charte" className="underline">
                Charte d&apos;usage
              </Link>{" "}
              acceptée le {new Date(profil.charte_acceptee_le).toLocaleDateString("fr-FR")}.
            </p>
          ) : (
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" name="charte" className="mt-1" />
              <span>
                J&apos;ai lu et j&apos;accepte la{" "}
                <Link href="/charte" target="_blank" className="text-sky-700 underline">
                  charte d&apos;usage
                </Link>{" "}
                et l&apos;utilisation de mes coordonnées décrite dans celle-ci.
              </span>
            </label>
          )}
        </Formulaire>
      </div>
    </div>
  );
}
