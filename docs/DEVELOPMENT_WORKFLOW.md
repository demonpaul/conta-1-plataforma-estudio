# Flux de treball

1. Issue amb l'objectiu i els criteris d'acceptació.
2. Branca `feat/…` o `fix/…`; commits petits amb format Conventional Commits.
3. Primer la prova, després el codi.
4. PR amb descripció, resultat de les comprovacions i captures si hi ha canvis visuals.
5. Vercel publica una previsualització de la PR.
6. Fusió a `main` amb la CI en verd i desplegament automàtic.

## Punts d'aprovació obligatoris

Abans de qualsevol d'aquests canvis cal l'aprovació explícita de la propietària del projecte, amb: què, per què, alternatives, avantatges i inconvenients, riscos i impacte.

- Dependències importants noves
- Canvis de framework o d'infraestructura
- Canvis d'esquema o migracions destructives
- Esborrament de dades
- Publicació a producció per primera vegada

## Desplegament

- Projecte Vercel `conta-1-plataforma-estudio`, connectat a aquest repositori. Branca de producció: `main`.
- Cada PR genera una previsualització; cada fusió a `main` es publica a producció.
- Variables (Vercel → Settings → Environment Variables): `NEXT_PUBLIC_SUPABASE_URL` i `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Totes dues són públiques per disseny.
- Regió de les funcions: `cdg1` (París), fixada a `vercel.json`: la més propera a Espanya i la mateixa zona que Supabase.
- Projecte Supabase `uyvzftepezrucoqsjlfi` (regió eu-west-3, pla gratuït). Es pausa després d'una setmana sense ús; es reactiva des del tauler sense perdre dades.
