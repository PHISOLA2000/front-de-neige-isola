export default function Charte() {
  return (
    <article className="carte mx-auto max-w-3xl space-y-4 text-sm leading-6 text-slate-700">
      <h1 className="text-2xl font-bold text-slate-900">Charte d&apos;usage et données personnelles</h1>

      <h2 className="text-lg font-semibold text-slate-900">À quoi sert ce site</h2>
      <p>
        Ce site permet aux conseils syndicaux des copropriétés du Front de neige d&apos;Isola 2000 de
        partager leurs expériences de rénovation énergétique : travaux réalisés, coûts, entreprises,
        aides, projets communs. Il est administré bénévolement par le président du conseil syndical
        de La Valette.
      </p>

      <h2 className="text-lg font-semibold text-slate-900">Règles d&apos;usage</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>L&apos;accès est personnel et réservé aux membres invités. Ne partagez pas votre mot de passe.</li>
        <li>Les informations et documents déposés servent uniquement aux conseils syndicaux. Ne les diffusez pas à l&apos;extérieur, en particulier les devis.</li>
        <li>Ne publiez aucun nom de copropriétaire, aucune situation individuelle (impayés, litiges) ni aucun procès-verbal non anonymisé.</li>
        <li>Les avis sur les entreprises restent factuels et mesurés.</li>
        <li>Prévenez l&apos;administrateur quand vous quittez votre conseil syndical : votre compte sera fermé.</li>
      </ul>

      <h2 className="text-lg font-semibold text-slate-900">Vos données personnelles</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li><strong>Données enregistrées :</strong> nom, adresse e-mail, téléphone (facultatif), fonction et copropriété.</li>
        <li><strong>Finalité :</strong> vous donner accès au site et permettre aux membres de se contacter.</li>
        <li><strong>Base légale :</strong> votre consentement, donné en acceptant cette charte.</li>
        <li><strong>Qui les voit :</strong> uniquement les membres connectés du site.</li>
        <li><strong>Hébergement :</strong> base de données Supabase située dans l&apos;Union européenne, site servi par Vercel.</li>
        <li><strong>Durée :</strong> tant que votre compte est ouvert. Elles sont effacées à la suppression du compte.</li>
        <li><strong>Vos droits :</strong> accès, rectification, effacement et retrait du consentement, sur la page « Mon compte » ou sur simple demande à l&apos;administrateur. Vous pouvez aussi saisir la CNIL (cnil.fr).</li>
      </ul>
      <p>Le site n&apos;utilise que les cookies nécessaires à la connexion, sans publicité ni mesure d&apos;audience.</p>
    </article>
  );
}
