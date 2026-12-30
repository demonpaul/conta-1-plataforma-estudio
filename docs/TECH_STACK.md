# Stack tècnic

Versions fixades a `pnpm-lock.yaml`. Actualitzacions només via PR amb la CI en verd.

| Peça                  | Versió                                          | Ús                      |
| --------------------- | ----------------------------------------------- | ----------------------- |
| Node.js               | 22 LTS                                          | Entorn d'execució       |
| pnpm                  | 10.28                                           | Gestor de paquets       |
| Next.js               | 16.5.3                                          | Framework               |
| React                 | 19.3.1                                          | Interfície              |
| TypeScript            | 5.9 (mode estricte, `noUncheckedIndexedAccess`) | Tipat                   |
| Tailwind CSS          | 4.3                                             | Estils                  |
| Zod                   | 4.6.7                                           | Validació               |
| @supabase/supabase-js | 2.121.0                                         | Client de base de dades |
| @supabase/ssr         | 0.12.7                                          | Sessió amb galetes      |
| Vitest                | 5.1.2                                           | Proves unitàries        |
| Playwright            | 1.66.1                                          | Proves al navegador     |
| ESLint + Prettier     | 10 / 3.10                                       | Estil i errors          |

Pendents de les fases següents: shadcn/ui, Recharts, MDX + KaTeX.

Nota: la proposta inicial indicava TypeScript 7.1.2. S'ha mantingut la 5.9 que instal·la `create-next-app` 16.5.3 perquè és la que valida `eslint-config-next`; vegeu DECISIONS.md.
