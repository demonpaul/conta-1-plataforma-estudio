# Proves

| Tipus     | Eina                     | Ordre                            | On                          |
| --------- | ------------------------ | -------------------------------- | --------------------------- |
| Tipus     | TypeScript               | `pnpm typecheck`                 | Tot el projecte             |
| Estil     | ESLint + Prettier        | `pnpm lint`, `pnpm format:check` | Tot el projecte             |
| Unitàries | Vitest                   | `pnpm test`                      | `src/**/*.test.ts`          |
| Navegador | Playwright               | `pnpm test:e2e`                  | `e2e/` (escriptori i mòbil) |
| RLS       | SQL sobre Supabase local | (fase 2)                         | `supabase/tests/`           |

## Regles

- Cada plantilla de pregunta es valida amb centenars de llavors: quatre opcions diferents, una sola correcta, imports positius i assentaments quadrats (Deure = Haver).
- Cap canvi es considera acabat sense executar `pnpm check`, `pnpm build` i `pnpm test:e2e`.

## Proves de base de dades

`pnpm test:db` crea un PostgreSQL 16 temporal, hi simula el mínim de Supabase (`supabase/tests/_stub_supabase.sql`: rols `anon` i `authenticated`, `auth.users`, `auth.uid()`), aplica totes les migracions i executa `rls.test.sql`. Comprova que cap usuari pot llegir, crear, modificar ni esborrar dades d'un altre, que `anon` no té accés i que esborrar el compte elimina totes les dades.
