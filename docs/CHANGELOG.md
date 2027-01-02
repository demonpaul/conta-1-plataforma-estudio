# Canvis

## 0.10.0 · 2027-01-02

- Vídeos de teoria d'Estadística I: estratègia d'examen i els 7 temes, amb capítols, a Teoria → Vídeos.

## 0.9.1 · 2026-12-31

- La imatge i la descripció que surten en compartir l'enllaç parlen de les tres assignatures.

## 0.9.0 · 2026-12-31

- Estadística I: 7 temes amb problemes de xifres noves (taules, tija i fulles i diagrames de caixa dibuixats), simulacre de 18 preguntes (error −0,33), apunts amb la taula N(0, 1), fallades i progrés.
- Exàmens anteriors d'Estadística I: gener 2013, juliol 2014 i gener 2015, amb l'enunciat reescrit i explicació de cada opció.

## 0.8.0 · 2026-12-31

- Diverses assignatures: la portada fa triar assignatura i després què s'hi vol fer. Comptabilitat I passa a `/comptabilitat-1/…`; les adreces antigues hi redirigeixen.
- Comptabilitat II: 120 models en 16 temes (assentaments, càlculs i teoria), estudi amb fórmula i càlculs, simulacre de 60 preguntes amb el pes de cada tema a l'examen de 2024 (error −0,25), fallades, estadístiques i 34 apartats d'apunts.
- Vídeos de teoria de Comptabilitat II: 5 episodis amb subtítols i capítols, a Teoria → Vídeos.
- Correcció respecte del material original: els resultats de l'immobilitzat intangible van a 670/770 (no 672/772, que són d'inversions immobiliàries), i el distractor «764» passa a ser el 765 del PGC de 1990.
- Estadístiques i fallades separades per assignatura, sense canvis a la base de dades.

## 0.7.0 · sense publicar

- Teoria contínua: tots els temes en una sola pàgina amb pestanyes fixes per tema, barra de progrés de lectura i botó «Següent». Contingut ampliat (més variants i 20 exemples nous, tots validats).
- Disseny modern: capçalera fixa amb vidre, navegació amb la secció activa, targetes amb ombra i fons amb llum de marca, botons nous, pàgina d'inici amb portada.
- Configuració: encerts seguits per dominar una fallada, exportar les dades (JSON) i esborrar tot el progrés.

## 0.6.0 · sense publicar

- Teoria: resum dels 10 temes, mètode de classificació amb taula de comptes trampa, estructura de la PyG i el balanç, assentaments d'exemple en format d'examen (tots validats: quadren i fan servir comptes del quadre).
- Nom «Plataforma Garnier», icona «PG», imatge per compartir i color de marca groc.

- Inici de sessió amb enllaç al correu (Supabase Auth, sense contrasenya) i botó per sortir.
- Es desen les sessions d'estudi, les rondes de classificació i els exàmens; el servidor recalcula sempre la correcció a partir de les llavors.
- Fallades: models fallats pendents de dominar (3 encerts seguits per treure'ls), per practicar amb xifres noves.
- Estadístiques i historial: exàmens fets, nota mitjana, encert de classificació, encert per tema i llista d'intents.
- L'app funciona igual sense configuració de Supabase (proves locals): simplement no desa.

## 0.5.0

- Simulacre d'examen: 20 assentaments, 20 comptes per classificar i un exercici de saldos, PyG i balanç amb 6 imports. Nota sobre 10 (34 % / 33 % / 33 %), correcció de cada part i explicació de com es calcula cada total.
- L'exercici de PyG i balanç es genera nou cada vegada i sempre quadra (balanç de comprovació i actiu = PN + passiu).

## 0.4.0

- Assentaments per temes: 34 models en 10 temes (els 27 models del dossier agrupats), amb xifres noves a cada pregunta, 4 opcions en format d'examen i explicació de cada opció.
- Mode estudi amb tria de temes i nombre de preguntes, resultat per tema i repàs de les fallades.
- Format mòbil dels assentaments en columna.

## 0.3.0

- Pràctica de classificació de comptes (A, P, PN, I, G): 171 comptes del PGC en català, ronda nova cada vegada que s'hi entra, correcció immediata amb explicació, comptes correctors marcats «en negatiu», resum per classe i dreceres de teclat.
- Capçalera de navegació i pàgina d'inici.

## 0.2.0

- Motor de preguntes en TypeScript: catàleg de comptes amb classificació, assentaments, format d'imports, construcció i validació de preguntes, regeneració per id.
- Banc de contingut buit amb validació automàtica de cada plantilla (300 llavors).
- Correcció de seguretat: `handle_new_user` ja no es pot cridar des de l'API.

- Esquema inicial de la base de dades: `profiles`, `attempts`, `attempt_answers`, `question_progress`, `classification_runs`.
- RLS a totes les taules i proves automàtiques (`pnpm test:db`).

## 0.1.0 · 2026-12-30

- Esquelet del projecte: Next.js 16, TypeScript estricte, Tailwind 4.
- Generador pseudoaleatori determinista amb proves.
- Capçaleres de seguretat.
- Proves unitàries (Vitest) i al navegador (Playwright, escriptori i mòbil).
- CI a GitHub Actions i Dependabot.
