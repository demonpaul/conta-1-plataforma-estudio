# Arquitectura

Monòlit Next.js (App Router) amb tres capes:

| Capa                      | Responsabilitat                                                                                 |
| ------------------------- | ----------------------------------------------------------------------------------------------- |
| Navegador (React)         | Genera les preguntes a partir d'una llavor, les mostra i en corregeix la resposta a l'instant   |
| Servidor Next.js (Vercel) | Server Actions validades amb Zod; regenera cada pregunta amb la seva llavor i recalcula la nota |
| Supabase                  | Autenticació (enllaç màgic) i PostgreSQL amb Row Level Security                                 |

## Generació de preguntes

Cada pregunta s'identifica com `plantilla#llavor`. El generador (`src/lib/engine`) és determinista: la mateixa llavor produeix la mateixa pregunta al client i al servidor, així que el servidor no s'ha de fiar del que envia el navegador.

### Mòduls del motor (`src/lib/engine`)

| Mòdul         | Fa                                                                          |
| ------------- | --------------------------------------------------------------------------- |
| `rng.ts`      | Generador determinista (mulberry32), enters, triar i barrejar               |
| `money.ts`    | Arrodoniment a cèntims i format 1.234,56                                    |
| `accounts.ts` | Catàleg de comptes amb la classificació A, P, PN, I o G                     |
| `entry.ts`    | Assentaments: quadre, clau canònica i text en format d'examen               |
| `question.ts` | Plantilles, construcció i validació de preguntes, banc i regeneració per id |

Una plantilla retorna l'enunciat, la resposta correcta i distractors amb el seu perquè. `buildQuestion` només dona una pregunta si la correcta és vàlida (i quadra, si és un assentament), hi ha 3 distractors vàlids i diferents, i tots els comptes existeixen al catàleg; si no, ho torna a provar fins a 40 vegades i, si cal, retorna `null`.

El contingut de Comptabilitat I viu a `src/lib/content/` i el de Comptabilitat II a `src/lib/content/c2/`; cada `bank.test.ts` valida totes les plantilles amb 300 llavors a la CI.

## Assignatures

`src/lib/subjects.ts` defineix cada assignatura: ruta, seccions i prefix dels ids de plantilla. Per afegir-ne una: una entrada allà, el seu `SubjectContent` (banc, temes i comptes), una entrada a `registry.ts` i les pàgines a `src/app/<ruta>/`, que reutilitzen els components `StudySession`, `TestExamSession`, `SubjectStats`, `SubjectFailed` i `ReaderShell`.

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
