# Architecture Decision Records (ADR)

Registro de decisiones técnicas para **App SSM × n8n**.

## Formato

Cada ADR sigue: **Contexto → Decisión → Consecuencias → Referencias**

## Índice

| ADR | Título | Estado |
|-----|--------|--------|
| [0001](./0001-nextjs-app-router.md) | Next.js 15 App Router | Aceptado |
| [0002](./0002-route-handler-bff-webhook.md) | Route Handler BFF para webhook | Aceptado |
| [0003](./0003-contrato-typescript-ssm.md) | Contrato TypeScript SSM | Aceptado |
| [0004](./0004-shadcn-ui-design-system.md) | shadcn/ui + Tailwind v4 | Aceptado |
| [0005](./0005-despliegue-vercel.md) | Despliegue Vercel y timeouts | Aceptado |
| [0006](./0006-integracion-n8n-workflow.md) | Integración workflow n8n | Aceptado |

## Cuándo crear un nuevo ADR

- Cambio de stack (ej. migrar a polling async)
- Nueva integración (BD, auth)
- Cambio de patrón BFF
- Decisión que afecte despliegue o contrato API

Nombrar: `0007-titulo-kebab-case.md`
