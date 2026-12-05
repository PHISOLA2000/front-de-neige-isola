"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * Arrivée depuis l'e-mail d'invitation : Supabase transmet la session dans
 * la partie de l'adresse située après le « # », lisible seulement par le navigateur.
 */
export default function Invitation() {
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const access_token = params.get("access_token");
    const refresh_token = params.get("refresh_token");
    const supabase = createClient();
    (async () => {
      if (access_token && refresh_token) {
        const { error } = await supabase.auth.setSession({ access_token, refresh_token });
        if (!error) return window.location.replace("/compte?bienvenue=1");
      } else {
        const { data } = await supabase.auth.getUser();
        if (data.user) return window.location.replace("/compte?bienvenue=1");
      }
      setErreur(true);
    })();
  }, []);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <div className="carte text-sm">
        {erreur ? (
          <>
            <p className="font-semibold">Ce lien d&apos;invitation n&apos;est plus valable.</p>
            <p className="mt-2 text-slate-600">
              Demandez à l&apos;administrateur de vous renvoyer une invitation, ou utilisez
              « Mot de passe oublié » sur la <a className="text-sky-700 underline" href="/connexion">page de connexion</a>.
            </p>
          </>
        ) : (
          <p>Ouverture de votre espace…</p>
        )}
      </div>
    </main>
  );
}
