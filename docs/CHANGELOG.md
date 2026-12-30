# Canvis

## 0.2.0 · sense publicar

- Esquema inicial de la base de dades: `profiles`, `attempts`, `attempt_answers`, `question_progress`, `classification_runs`.
- RLS a totes les taules i proves automàtiques (`pnpm test:db`).

## 0.1.0 · 2026-12-30

- Esquelet del projecte: Next.js 16, TypeScript estricte, Tailwind 4.
- Generador pseudoaleatori determinista amb proves.
- Capçaleres de seguretat.
- Proves unitàries (Vitest) i al navegador (Playwright, escriptori i mòbil).
- CI a GitHub Actions i Dependabot.
