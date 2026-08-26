# App SSM × n8n

Interfaz web para análisis **Soft Systems Methodology (Mundo 2 / SCDM problemático)** conectada al workflow n8n en la nube.

## Stack

- Next.js 15 + TypeScript + Tailwind CSS v4 + shadcn/ui
- Despliegue: Vercel (Pro recomendado — ver ADR-0005)

## Inicio rápido

```bash
npm install
cp .env.example .env.local
# Editar SSM_WEBHOOK_URL si cambia
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

## Documentación

| Recurso | Descripción |
|---------|-------------|
| [docs/README.md](./docs/README.md) | Índice general |
| [docs/specs/](./docs/specs/) | Historias de usuario |
| [docs/adr/](./docs/adr/) | Decisiones de arquitectura |

## Webhook n8n

- **Producción:** `https://jeffersonflores.app.n8n.cloud/webhook/ssm-analysis`
- Workflow debe estar **activado** en n8n Cloud
- Credenciales OpenAI (6 nodos GPT) y SerpAPI configuradas manualmente

## API local

```bash
# Fase 1 — envía stakeholders desde la app (ya no hardcodeados en n8n)
POST /api/ssm/analisis-individual
{ "case_context": "...", "stakeholders": ["ID | Rol | Dominante"] }

# Fase 2 — después de fase 1
POST /api/ssm/sintesis-colectiva
{ "case_context": "...", "fase1_result": { ...respuesta fase 1... } }
```

Variables en `.env.local`: `SSM_WEBHOOK_FASE1_URL`, `SSM_WEBHOOK_FASE2_URL`.

## Tipos

Contrato compartido en [`src/types/ssm.ts`](./src/types/ssm.ts).

## Browser support

This project's Baseline target is **Baseline 2024**.
