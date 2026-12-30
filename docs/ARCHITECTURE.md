# Arquitectura

Monòlit Next.js (App Router) amb tres capes:

| Capa                      | Responsabilitat                                                                                 |
| ------------------------- | ----------------------------------------------------------------------------------------------- |
| Navegador (React)         | Genera les preguntes a partir d'una llavor, les mostra i en corregeix la resposta a l'instant   |
| Servidor Next.js (Vercel) | Server Actions validades amb Zod; regenera cada pregunta amb la seva llavor i recalcula la nota |
| Supabase                  | Autenticació (enllaç màgic) i PostgreSQL amb Row Level Security                                 |

## Generació de preguntes

Cada pregunta s'identifica com `plantilla#llavor`. El generador (`src/lib/engine`) és determinista: la mateixa llavor produeix la mateixa pregunta al client i al servidor, així que el servidor no s'ha de fiar del que envia el navegador.

## Estructura de carpetes

| Carpeta                | Contingut                                           |
| ---------------------- | --------------------------------------------------- |
| `src/app/`             | Rutes                                               |
| `src/components/`      | Components d'interfície                             |
| `src/lib/engine/`      | Generador de preguntes, sense dependències de React |
| `src/lib/scoring/`     | Càlcul de notes, compartit per client i servidor    |
| `src/lib/db/`          | Accés a Supabase i tipus generats                   |
| `content/`             | Teoria (MDX) i quadre de comptes                    |
| `supabase/migrations/` | SQL versionat                                       |
| `e2e/`                 | Proves de Playwright                                |
