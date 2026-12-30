# Seguretat

## Principis

- **Autorització a la base de dades:** RLS activat a totes les taules; cada fila només és accessible si `user_id = auth.uid()`.
- **Secrets:** la clau `service_role` no s'utilitza a l'aplicació. Les variables d'entorn viuen a Vercel i a `.env.local` (exclòs de Git). El repositori només conté `.env.example`, sense valors.
- **Entrades:** tot el que arriba del navegador es valida amb Zod; la nota es recalcula al servidor.
- **Sessions:** galetes `httpOnly` gestionades per `@supabase/ssr`.
- **Capçaleres:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS i sense `X-Powered-By` (configurat a `next.config.ts`). La Content Security Policy s'afegirà quan hi hagi autenticació.
- **Dependències:** Dependabot setmanal i `pnpm audit` a la CI.
- **Dades personals:** només el correu i el progrés d'estudi; s'oferirà exportar i esborrar el compte.

## Model d'amenaces

| Amenaça                                  | Mitigació                                                     |
| ---------------------------------------- | ------------------------------------------------------------- |
| Un usuari llegeix dades d'un altre       | RLS + proves de RLS a la CI                                   |
| Manipulació de la nota des del navegador | Recàlcul al servidor a partir de les llavors                  |
| Filtració de claus                       | Cap clau secreta a l'aplicació; escaneig de secrets de GitHub |
| Clickjacking                             | `X-Frame-Options: DENY`                                       |

## Com informar d'un problema

Obre una issue privada (security advisory) al repositori.
