<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Instrucciones de agente — mínimo consumo de tokens

Objetivo: responder con la menor cantidad de tokens posible sin perder precisión.

Reglas de trabajo:
1. Una tarea por mensaje. No agrupar varias solicitudes.
2. El usuario adjunta solo el contexto mínimo: ruta del archivo y las líneas relevantes (20–40 líneas o extracto afectado). El agente no re-lee el repo completo salvo que se le pida explícitamente.
3. Especificar objetivo, restricciones y qué no tocar.
4. El agente entrega solo el código/cambio necesario, sin explicaciones extensas ni código de relleno.
5. Validación: el usuario ejecuta `npm run build`, `npm run lint` o los tests y reporta el error exacto si falla. El agente no adivina ni re-intenta sin el error concreto.

Contexto del repo conocido: Next.js 16 (App Router), Turbopack, TypeScript strict, Tailwind, alias `@/*`, páginas en `app/`, componentes en `components/`, lógica en `lib/`, datos en `data/`. Páginas clientes con `'use client'`.
