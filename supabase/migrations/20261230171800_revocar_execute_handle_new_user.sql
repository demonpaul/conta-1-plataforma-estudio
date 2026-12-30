-- La funció només l'ha d'executar el trigger d'auth.users, mai l'API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
