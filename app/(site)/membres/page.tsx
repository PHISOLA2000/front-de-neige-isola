import { redirect } from "next/navigation";
import { Formulaire } from "@/components/Formulaire";
import { exigerProfil } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { inviterMembre, modifierMembre, supprimerMembre } from "../actions";

export default async function Membres() {
  const profil = await exigerProfil();
  if (profil.role !== "admin") redirect("/");
  const supabase = await createClient();
  const [{ data: copros }, { data: membres }] = await Promise.all([
    supabase.from("coproprietes").select("id, nom").order("nom"),
    supabase.from("profils").select("*").order("cree_le"),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Membres</h1>
        <p className="mt-1 text-slate-600">
          Invitez le président du conseil syndical et un ou deux membres par copropriété. Personne ne
          peut s&apos;inscrire seul.
        </p>
      </div>

      <section className="carte">
        <h2 className="mb-3 text-lg font-semibold">Inviter une personne</h2>
        <Formulaire action={inviterMembre} libelle="Envoyer l'invitation">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="etiquette">
              Adresse e-mail
              <input name="email" type="email" required className="champ" />
            </label>
            <label className="etiquette">
              Copropriété
              <select name="copropriete_id" required defaultValue="" className="champ">
                <option value="" disabled>
                  Choisir…
                </option>
                {(copros ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nom}
                  </option>
                ))}
              </select>
            </label>
            <label className="etiquette">
              Nom et prénom
              <input name="nom" className="champ" />
            </label>
            <label className="etiquette">
              Fonction
              <input name="fonction" placeholder="Président du conseil syndical" className="champ" />
            </label>
          </div>
          <p className="text-xs text-slate-500">
            N&apos;invitez une personne qu&apos;avec son accord. Elle recevra un e-mail avec un lien
            pour choisir son mot de passe.
          </p>
        </Formulaire>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Comptes ({membres?.length ?? 0})</h2>
        <ul className="space-y-3">
          {(membres ?? []).map((m) => (
            <li key={m.id} className="carte">
              <p className="font-medium">
                {m.nom ?? "Nom non renseigné"}{" "}
                <span className="font-normal text-slate-500">· {m.email}</span>
              </p>
              <p className="mb-3 text-xs text-slate-500">
                {m.fonction ? `${m.fonction} · ` : ""}
                {m.charte_acceptee_le ? "Charte acceptée" : "N'a pas encore activé son compte"}
              </p>
              <Formulaire
                action={modifierMembre.bind(null, m.id)}
                libelle="Enregistrer"
                className="flex flex-wrap items-end gap-3"
              >
                <label className="etiquette">
                  Copropriété
                  <select name="copropriete_id" defaultValue={m.copropriete_id ?? ""} className="champ">
                    <option value="">Aucune</option>
                    {(copros ?? []).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nom}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="etiquette">
                  Rôle
                  <select name="role" defaultValue={m.role} className="champ">
                    <option value="membre">Membre</option>
                    <option value="admin">Administrateur</option>
                  </select>
                </label>
                <label className="flex items-center gap-2 pb-2 text-sm">
                  <input type="checkbox" name="actif" defaultChecked={m.actif} /> Compte actif
                </label>
              </Formulaire>
              {m.id !== profil.id && (
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-rose-700">Supprimer ce compte</summary>
                  <Formulaire
                    action={supprimerMembre.bind(null, m.id)}
                    libelle="Supprimer le compte"
                    className="mt-2 space-y-2"
                  >
                    <label className="flex items-center gap-2">
                      <input type="checkbox" name="confirmer" /> Je confirme. Ses coordonnées sont
                      effacées, ses fiches travaux restent.
                    </label>
                  </Formulaire>
                </details>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
