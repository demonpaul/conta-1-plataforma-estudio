-- Proves de RLS. Falla (error) si algun usuari pot veure o tocar dades d'un altre.
\set ON_ERROR_STOP on
insert into auth.users values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com');

do $$ begin
  assert (select count(*) from public.profiles) = 2, 'el trigger ha de crear els perfils';
end $$;

-- Dades de l'usuari A
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
insert into public.attempts (id, mode, tema, total) values ('11111111-1111-1111-1111-111111111111', 'examen', null, 60);
insert into public.attempt_answers (attempt_id, template_id, seed, chosen, is_correct)
  values ('11111111-1111-1111-1111-111111111111', 't1_compra', 42, 1, true);
insert into public.question_progress (question_key, fails) values ('t1_compra#42', 1);
insert into public.classification_runs (total, correct) values (20, 15);

-- L'usuari B no veu res d'A
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
do $$ begin
  assert (select count(*) from public.profiles) = 1, 'B només veu el seu perfil';
  assert (select count(*) from public.attempts) = 0, 'B no veu intents d''A';
  assert (select count(*) from public.attempt_answers) = 0, 'B no veu respostes d''A';
  assert (select count(*) from public.question_progress) = 0, 'B no veu progrés d''A';
  assert (select count(*) from public.classification_runs) = 0, 'B no veu classificació d''A';
end $$;

-- B no pot modificar ni esborrar dades d'A (0 files afectades)
do $$
declare n int;
begin
  update public.attempts set score = 10; get diagnostics n = row_count;
  assert n = 0, 'B no pot modificar intents d''A';
  delete from public.question_progress; get diagnostics n = row_count;
  assert n = 0, 'B no pot esborrar progrés d''A';
  update public.profiles set theme = 'dark' where id = '00000000-0000-0000-0000-00000000000a'; get diagnostics n = row_count;
  assert n = 0, 'B no pot modificar el perfil d''A';
end $$;

-- B no pot crear files a nom d'A
do $$ begin
  begin
    insert into public.attempts (user_id, mode, total) values ('00000000-0000-0000-0000-00000000000a', 'estudi', 1);
    raise exception 'FALLA: B ha creat un intent a nom d''A';
  exception when insufficient_privilege then null;
  end;
  -- ni afegir respostes a un intent d'A
  begin
    insert into public.attempt_answers (attempt_id, template_id, seed)
      values ('11111111-1111-1111-1111-111111111111', 'x', 1);
    raise exception 'FALLA: B ha afegit respostes a un intent d''A';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Restriccions de dades
do $$ begin
  begin
    insert into public.attempts (mode, total, correct) values ('examen', 5, 9);
    raise exception 'FALLA: s''ha acceptat correct > total';
  exception when check_violation then null;
  end;
  begin
    update public.profiles set theme = 'neon';
    raise exception 'FALLA: s''ha acceptat un tema invàlid';
  exception when check_violation then null;
  end;
end $$;

-- Un usuari anònim no té accés
reset role;
set role anon;
do $$ begin
  begin
    perform 1 from public.attempts;
    raise exception 'FALLA: anon pot llegir attempts';
  exception when insufficient_privilege then null;
  end;
end $$;

-- A sí que veu les seves dades
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
do $$ begin
  assert (select count(*) from public.attempts) = 1, 'A veu el seu intent';
  assert (select count(*) from public.attempt_answers) = 1, 'A veu la seva resposta';
end $$;

-- Esborrar el compte elimina totes les seves dades (RGPD)
reset role;
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  assert (select count(*) from public.attempts) = 0, 'cascada a attempts';
  assert (select count(*) from public.attempt_answers) = 0, 'cascada a attempt_answers';
  assert (select count(*) from public.question_progress) = 0, 'cascada a question_progress';
  assert (select count(*) from public.classification_runs) = 0, 'cascada a classification_runs';
end $$;

-- La funció del trigger no es pot cridar des de l'API
do $$ begin
  assert not has_function_privilege('anon', 'public.handle_new_user()', 'execute'), 'anon no pot executar handle_new_user';
  assert not has_function_privilege('authenticated', 'public.handle_new_user()', 'execute'), 'authenticated no pot executar handle_new_user';
end $$;

\echo 'RLS: totes les proves superades'
