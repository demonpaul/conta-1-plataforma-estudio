# Registre de decisions

## ADR-001 · Stack: Next.js + Supabase + Vercel (2026-12-30)

**Decisió:** aplicació web Next.js amb TypeScript, Supabase (PostgreSQL + Auth + RLS) i Vercel. Aprovada per la propietària (opció A de la proposta tècnica).
**Alternatives:** artifact dins de Claude (B); Next.js estàtic sense base de dades (C).
**Conseqüència:** cal mantenir tres comptes externs; cost 0 € en els plans gratuïts.

## ADR-002 · Preguntes amb plantilles deterministes, sense IA (2026-12-30)

**Decisió:** les preguntes es generen amb plantilles TypeScript i una llavor (mulberry32).
**Motiu:** respostes verificables amb proves, cap cost per pregunta, cap solució inventada.

## ADR-003 · TypeScript 5.9 en lloc de 7.1 (2026-12-30)

**Decisió:** mantenir la versió que instal·la `create-next-app` 16.5.3.
**Motiu:** és la versió amb què `eslint-config-next` està provat. Es revisarà quan el pugi.

## ADR-004 · Tipografia del sistema (2026-12-30)

**Decisió:** sense `next/font/google` en aquesta fase.
**Motiu:** evita descàrregues de fonts en temps de compilació; es pot revisar a la fase de disseny.

## ADR-005 · Regió París (cdg1) i web pública (2026-12-30)

**Decisió:** les funcions de Vercel s'executen a París (`cdg1`) i la web és pública des del primer desplegament.
**Motiu:** Vercel no té regió a Espanya; París és la més propera i coincideix amb Supabase (eu-west-3), així cada consulta a la base de dades no creua l'Atlàntic. La propietària va triar mantenir la web pública.

## ADR-006 · Marca pròpia «Plataforma Garnier» (2026-12-30)

**Decisió:** icona «PG» i imatge per compartir pròpies, en negre i groc fosforit (#e3f21d), amb la tipografia Anton (llicència SIL OFL, inclosa a `src/fonts/Anton-OFL.txt`) servida des del repositori.
**Motiu:** la propietària volia l'estil d'un cartel d'una altra marca; s'ha fet un disseny propi inspirat en aquest estil perquè la web és pública i no ha de dur logos de tercers.

## ADR-007 · Diverses assignatures sense canviar l'esquema (2026-12-30)

**Decisió:** cada assignatura té ruta pròpia (`/comptabilitat-1`, `/comptabilitat-2`) i els ids de les seves plantilles porten un prefix (`c2_`). Comptabilitat I no en porta, perquè ja hi ha progrés desat amb els ids antics. Les consultes filtren per aquest prefix.
**Alternativa:** una columna `subject` a `attempts`, `attempt_answers` i `question_progress`.
**Conseqüència:** cap migració ni risc per a les dades existents. L'assignatura d'un intent es dedueix de les seves respostes, i tot intent en té almenys una. Els temes desats han de ser entre 1 i 30.

## ADR-008 · Vídeos servits des del repositori (2026-12-30)

**Decisió:** els 5 episodis (900p, H.264, d'uns 55 MB cadascun) són a `public/videos/c2` i els serveix la CDN de Vercel, amb peticions per trossos.
**Alternatives:** YouTube (caldria un compte i surt de la plataforma); Supabase Storage (límit de mida per fitxer i de transferència al pla gratuït).
**Conseqüència:** el repositori creix uns 290 MB i l'historial de Git els conserva encara que s'esborrin: no s'han de tornar a pujar versions noves sense necessitat.
**Ampliació (2027-01-02):** els 8 vídeos d'Estadística I (uns 100 MB en total) són a `public/videos/est`, sense recomprimir i sense subtítols.

## ADR-009 · Fórmules en MathML pregenerat (2026-12-30)

**Decisió:** els apunts de Comptabilitat II es desen a `teoria.json` amb les fórmules ja convertides a MathML (KaTeX, fora de l'aplicació). El TeX original queda dins de cada fórmula (`annotation`).
**Motiu:** cap dependència nova ni JavaScript de fórmules al navegador.
