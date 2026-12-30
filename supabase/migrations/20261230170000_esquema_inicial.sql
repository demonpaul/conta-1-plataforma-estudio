-- Esquema inicial · Comptabilitat I · Plataforma d'estudi
-- Totes les taules tenen RLS: cada usuari només veu i modifica les seves files.

-- ───────────────────────── Perfils ─────────────────────────
create table public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  theme           text not null default 'system' check (theme in ('system', 'light', 'dark')),
  mastery_streak  smallint not null default 3 check (mastery_streak between 1 and 10),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
comment on table public.profiles is 'Preferències de cada usuari.';
comment on column public.profiles.mastery_streak is 'Encerts seguits per considerar dominada una pregunta fallada.';

-- Crea el perfil automàticament quan es registra un usuari.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── Intents (sessions i exàmens) ─────────────────────────
create table public.attempts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  mode         text not null check (mode in ('estudi', 'examen', 'falladas')),
  tema         smallint check (tema between 1 and 30),
  started_at   timestamptz not null default now(),
  finished_at  timestamptz,
  duration_s   integer check (duration_s >= 0),
  total        smallint not null default 0 check (total >= 0),
  correct      smallint not null default 0 check (correct >= 0),
  wrong        smallint not null default 0 check (wrong >= 0),
  blank        smallint not null default 0 check (blank >= 0),
  score        numeric(5, 2) check (score between 0 and 10),
  check (correct + wrong + blank <= total),
  check (finished_at is null or finished_at >= started_at)
);
create index attempts_user_started_idx on public.attempts (user_id, started_at desc);

-- ───────────────────────── Respostes de cada intent ─────────────────────────
create table public.attempt_answers (
  id           bigint generated always as identity primary key,
  attempt_id   uuid not null references public.attempts (id) on delete cascade,
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  template_id  text not null check (char_length(template_id) between 1 and 80),
  seed         bigint not null,
  tema         smallint check (tema between 1 and 30),
  chosen       smallint check (chosen between 0 and 3),
  is_correct   boolean,
  answered_at  timestamptz not null default now(),
  unique (attempt_id, template_id, seed)
);
create index attempt_answers_attempt_idx on public.attempt_answers (attempt_id);
create index attempt_answers_user_idx on public.attempt_answers (user_id, answered_at desc);

-- ───────────────────────── Progrés per pregunta ─────────────────────────
create table public.question_progress (
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_key  text not null check (char_length(question_key) between 3 and 120),
  tema          smallint check (tema between 1 and 30),
  fails         integer not null default 0 check (fails >= 0),
  streak        integer not null default 0 check (streak >= 0),
  mastered      boolean not null default false,
  updated_at    timestamptz not null default now(),
  primary key (user_id, question_key)
);
create index question_progress_pending_idx on public.question_progress (user_id) where not mastered;

-- ───────────────────────── Pràctica de classificació ─────────────────────────
create table public.classification_runs (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  started_at   timestamptz not null default now(),
  finished_at  timestamptz,
  total        smallint not null default 0 check (total >= 0),
  correct      smallint not null default 0 check (correct >= 0),
  check (correct <= total)
);
create index classification_runs_user_idx on public.classification_runs (user_id, started_at desc);

-- ───────────────────────── updated_at automàtic ─────────────────────────
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger question_progress_touch before update on public.question_progress
  for each row execute function public.touch_updated_at();

-- ───────────────────────── Seguretat a nivell de fila ─────────────────────────
alter table public.profiles            enable row level security;
alter table public.attempts            enable row level security;
alter table public.attempt_answers     enable row level security;
alter table public.question_progress   enable row level security;
alter table public.classification_runs enable row level security;

-- Els usuaris anònims no tenen cap accés.
revoke all on public.profiles, public.attempts, public.attempt_answers,
              public.question_progress, public.classification_runs from anon;

-- Perfil: llegir i modificar el propi (es crea per trigger; no s'esborra des del client).
create policy "perfil propi: llegir" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "perfil propi: modificar" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Intents
create policy "intents propis: llegir" on public.attempts
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "intents propis: crear" on public.attempts
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "intents propis: modificar" on public.attempts
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "intents propis: esborrar" on public.attempts
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Respostes: a més, l'intent ha de ser de l'usuari.
create policy "respostes pròpies: llegir" on public.attempt_answers
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "respostes pròpies: crear" on public.attempt_answers
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.attempts a where a.id = attempt_id and a.user_id = (select auth.uid()))
  );
create policy "respostes pròpies: esborrar" on public.attempt_answers
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Progrés
create policy "progrés propi: llegir" on public.question_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "progrés propi: crear" on public.question_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "progrés propi: modificar" on public.question_progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "progrés propi: esborrar" on public.question_progress
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Classificació
create policy "classificació pròpia: llegir" on public.classification_runs
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "classificació pròpia: crear" on public.classification_runs
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "classificació pròpia: modificar" on public.classification_runs
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "classificació pròpia: esborrar" on public.classification_runs
  for delete to authenticated using ((select auth.uid()) = user_id);
