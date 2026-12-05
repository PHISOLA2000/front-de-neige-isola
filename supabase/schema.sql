-- =====================================================================
-- Front de neige d'Isola 2000 : base de données du site de partage
-- À coller une seule fois dans Supabase > SQL Editor, puis « Run ».
-- =====================================================================

-- ---------- Tables ----------------------------------------------------

create table public.coproprietes (
  id          uuid primary key default gen_random_uuid(),
  nom         text not null unique,
  nb_lots     integer,
  syndic      text,
  annee_construction integer,
  chauffage   text,
  dpe         text,
  notes       text,
  maj_le      timestamptz not null default now()
);

create table public.profils (
  id              uuid primary key references auth.users (id) on delete cascade,
  email           text not null,
  nom             text,
  telephone       text,
  fonction        text,
  copropriete_id  uuid references public.coproprietes (id) on delete set null,
  role            text not null default 'membre' check (role in ('admin', 'membre')),
  actif           boolean not null default false,
  charte_acceptee_le timestamptz,
  cree_le         timestamptz not null default now()
);

create table public.travaux (
  id              uuid primary key default gen_random_uuid(),
  copropriete_id  uuid not null references public.coproprietes (id) on delete cascade,
  type            text not null check (type in
                    ('toiture', 'facades', 'isolation', 'menuiseries', 'chauffage',
                     'ventilation', 'ascenseurs', 'parties_communes', 'audit', 'autre')),
  titre           text not null,
  statut          text not null default 'projet' check (statut in
                    ('projet', 'etude', 'vote', 'en_cours', 'termine', 'abandonne')),
  annee           integer,
  entreprise      text,
  maitre_oeuvre   text,
  cout_total      numeric(12, 2),
  cout_par_lot    numeric(12, 2),
  aides           text,
  satisfaction    integer check (satisfaction between 1 and 5),
  description     text,
  conseils        text,
  auteur_id       uuid references public.profils (id) on delete set null,
  cree_le         timestamptz not null default now(),
  maj_le          timestamptz not null default now()
);

create index travaux_copropriete_idx on public.travaux (copropriete_id);
create index travaux_type_idx on public.travaux (type);

-- ---------- Fonctions d'aide pour les règles d'accès ------------------

create or replace function public.est_membre()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profils where id = (select auth.uid()) and actif);
$$;

create or replace function public.est_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profils
                 where id = (select auth.uid()) and actif and role = 'admin');
$$;

create or replace function public.ma_copropriete()
returns uuid language sql stable security definer set search_path = ''
as $$
  select copropriete_id from public.profils where id = (select auth.uid()) and actif;
$$;

revoke execute on function public.est_membre(), public.est_admin(), public.ma_copropriete() from public, anon;
grant execute on function public.est_membre(), public.est_admin(), public.ma_copropriete() to authenticated;

-- ---------- Création automatique du profil ----------------------------
-- Le tout premier compte devient administrateur. Ensuite, seul un compte
-- créé par invitation est actif : une inscription libre, même si elle
-- était activée par erreur, ne donnerait accès à rien.

create or replace function public.creer_profil()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  premier boolean;
  copro uuid;
begin
  select not exists (select 1 from public.profils) into premier;
  begin
    copro := nullif(new.raw_user_meta_data ->> 'copropriete_id', '')::uuid;
  exception when others then
    copro := null;
  end;
  insert into public.profils (id, email, nom, fonction, copropriete_id, role, actif)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'nom',
    new.raw_user_meta_data ->> 'fonction',
    case when new.invited_at is not null or premier then copro end,
    case when premier then 'admin' else 'membre' end,
    premier or new.invited_at is not null
  );
  return new;
end;
$$;

revoke execute on function public.creer_profil() from public, anon, authenticated;

create trigger a_la_creation_du_compte
  after insert on auth.users
  for each row execute function public.creer_profil();

-- Un membre ne peut pas modifier lui-même son rôle, son statut ni sa copropriété.
create or replace function public.proteger_profil()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not public.est_admin() then
    new.role := old.role;
    new.actif := old.actif;
    new.copropriete_id := old.copropriete_id;
    new.email := old.email;
  end if;
  return new;
end;
$$;

revoke execute on function public.proteger_profil() from public, anon, authenticated;

create trigger avant_modification_profil
  before update on public.profils
  for each row execute function public.proteger_profil();

-- ---------- Règles d'accès (rien n'est lisible sans connexion) ---------

alter table public.coproprietes enable row level security;
alter table public.profils      enable row level security;
alter table public.travaux      enable row level security;

revoke all on public.coproprietes, public.profils, public.travaux from anon;
grant select, insert, update, delete on public.coproprietes, public.profils, public.travaux to authenticated;

-- Copropriétés : lecture par tous les membres, modification par les membres
-- de la copropriété concernée ou par l'administrateur.
create policy "copros lecture" on public.coproprietes
  for select to authenticated using (public.est_membre());
create policy "copros modification" on public.coproprietes
  for update to authenticated
  using (public.est_admin() or id = public.ma_copropriete())
  with check (public.est_admin() or id = public.ma_copropriete());
create policy "copros ajout admin" on public.coproprietes
  for insert to authenticated with check (public.est_admin());
create policy "copros suppression admin" on public.coproprietes
  for delete to authenticated using (public.est_admin());

-- Profils : chacun voit le sien, les membres actifs voient l'annuaire.
create policy "profils lecture" on public.profils
  for select to authenticated using (id = (select auth.uid()) or public.est_membre());
create policy "profils modification" on public.profils
  for update to authenticated
  using (id = (select auth.uid()) or public.est_admin())
  with check (id = (select auth.uid()) or public.est_admin());

-- Travaux : lecture par tous les membres, écriture pour sa copropriété.
create policy "travaux lecture" on public.travaux
  for select to authenticated using (public.est_membre());
create policy "travaux ajout" on public.travaux
  for insert to authenticated
  with check (public.est_admin() or copropriete_id = public.ma_copropriete());
create policy "travaux modification" on public.travaux
  for update to authenticated
  using (public.est_admin() or copropriete_id = public.ma_copropriete())
  with check (public.est_admin() or copropriete_id = public.ma_copropriete());
create policy "travaux suppression" on public.travaux
  for delete to authenticated
  using (public.est_admin() or copropriete_id = public.ma_copropriete());

-- ---------- Données de départ (registre national des copropriétés) -----

insert into public.coproprietes (nom, syndic, notes) values
  ('La Lombarde',   'Citya Baie des Anges',  null),
  ('Le Malinvern',  'Home Gestion Service',  null),
  ('Le Saint-Pierre', 'Coprogest',           null),
  ('Le Pélevos',    'W Immocopro',           null),
  ('Le Tavels',     'Azurefi',               null),
  ('La Mercière',   null, 'Absente du registre national, à vérifier.'),
  ('Le Vermeil',    'W Immocopro',           null),
  ('Le Pignals',    null, 'Pas de syndic déclaré au registre depuis juin 2024, à vérifier.'),
  ('La Valette',    'W Immocopro',           null);
