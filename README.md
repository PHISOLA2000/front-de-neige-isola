# Front de neige Isola 2000 · site de partage

Espace réservé aux conseils syndicaux des copropriétés du Front de neige d'Isola 2000
pour partager leurs expériences de rénovation énergétique.

- **Site** : Next.js, hébergé sur Vercel.
- **Données, comptes** : Supabase (région Union européenne). Le schéma et les règles
  d'accès sont dans `supabase/schema.sql`.
- **Accès** : sur invitation uniquement, depuis la page « Membres » de l'administrateur.

## Variables d'environnement

Voir `.env.example`. La clé `SUPABASE_SECRET_KEY` ne sert qu'aux invitations et aux
suppressions de compte, côté serveur, après vérification du rôle administrateur.

## Développement

```bash
npm install
npm run dev
```
