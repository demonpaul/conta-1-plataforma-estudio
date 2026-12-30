# Seguretat

## Principis

- **Autorització a la base de dades:** RLS activat a totes les taules; cada fila només és accessible si `user_id = auth.uid()`.
- **Secrets:** la clau `service_role` no s'utilitza a l'aplicació. Les variables d'entorn viuen a Vercel i a `.env.local` (exclòs de Git). El repositori només conté `.env.example`, sense valors.
- **Entrades:** tot el que arriba del navegador es valida amb Zod; la nota es recalcula al servidor.
- **Sessions:** galetes `httpOnly` gestionades per `@supabase/ssr`.
- **Capçaleres:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS i sense `X-Powered-By` (configurat a `next.config.ts`). La Content Security Policy s'afegirà quan hi hagi autenticació.
- **Dependències:** Dependabot setmanal i `pnpm audit` a la CI.
- **Dades personals:** només el correu i el progrés d'estudi. A `/configuracio` es poden exportar (JSON) i esborrar tot el progrés. Esborrar el compte d'Auth requereix una funció SQL nova (pendent d'aprovació).

## Autenticació i desament

- Enllaç màgic de Supabase Auth (PKCE). La sessió viu en galetes `httpOnly` i el proxy (`src/proxy.ts`) la renova.
- Les Server Actions de `src/lib/actions/save.ts` validen l'entrada amb Zod, identifiquen l'usuari amb `getClaims()` (mai amb el que envia el navegador) i **recalculen la correcció al servidor** regenerant cada pregunta, o l'examen sencer, a partir de la llavor.
- Les redireccions després d'entrar només accepten camins interns (`safeNext`).

## Model d'amenaces

| Amenaça                                  | Mitigació                                                     |
| ---------------------------------------- | ------------------------------------------------------------- |
| Un usuari llegeix dades d'un altre       | RLS + proves de RLS a la CI                                   |
| Manipulació de la nota des del navegador | Recàlcul al servidor a partir de les llavors                  |
| Filtració de claus                       | Cap clau secreta a l'aplicació; escaneig de secrets de GitHub |
| Clickjacking                             | `X-Frame-Options: DENY`                                       |

## Com informar d'un problema

Obre una issue privada (security advisory) al repositori.
