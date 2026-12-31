# Plataforma Garnier

Aplicació web per estudiar Comptabilitat I, Comptabilitat II (PGC 2007) i Estadística I: pràctica per temes, simulacres d'examen, teoria, vídeos i seguiment del progrés.

## Requisits

- Node.js 22 o superior
- pnpm 10 (`corepack enable`)

## Arrencar en local

```bash
pnpm install
cp .env.example .env.local   # omple els valors de Supabase
pnpm dev                      # http://localhost:3000
```

## Comprovacions

```bash
pnpm check       # tipus, lint, format i tests unitaris
pnpm build       # compilació de producció
pnpm test:e2e    # proves al navegador (Playwright)
```

Si no pots descarregar els navegadors de Playwright, indica un Chromium ja instal·lat amb `PW_CHROMIUM_PATH=/ruta/a/chrome pnpm test:e2e`.

## Desplegament

Cada push a `main` es desplega a Vercel; cada PR té una previsualització pròpia. Les variables d'entorn es configuren a Vercel, mai al repositori.

## Documentació

Vegeu [`docs/`](docs/): arquitectura, stack, seguretat, proves, flux de treball, decisions i canvis.
