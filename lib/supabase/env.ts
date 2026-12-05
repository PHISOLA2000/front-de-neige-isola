// Plusieurs noms acceptés : ceux saisis à la main et ceux posés
// automatiquement par l'intégration Supabase de Vercel.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";
export const estConfigure = Boolean(SUPABASE_URL && SUPABASE_KEY);
