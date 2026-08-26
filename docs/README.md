# Documentación — App SSM × n8n

Aplicación web para orquestar análisis **Soft Systems Methodology (SSM)** en **Mundo 2 (SCDM problemático)** contra un workflow n8n desplegado en n8n Cloud.

## Índice

| Carpeta | Contenido |
|---------|-----------|
| [specs/](./specs/) | Historias de usuario detalladas (requerimientos funcionales) |
| [adr/](./adr/) | Architecture Decision Records (decisiones técnicas y de despliegue) |

## Arquitectura de alto nivel

```
┌─────────────┐     POST JSON      ┌──────────────────┐
│  Next.js    │ ─────────────────► │  API Route       │
│  App (UI)   │                    │  /api/ssm/analyze│
└─────────────┘                    └────────┬─────────┘
       ▲                                    │ POST (timeout extendido)
       │ JSON SSMWebhookResponse            ▼
       └──────────────────────────  ┌──────────────────┐
                                    │  n8n Workflow    │
                                    │  ssm-analysis    │
                                    └──────────────────┘
```

### Pipeline n8n (resumen)

1. **Webhook App** o **Manual Trigger** → Definir Caso → Expandir Stakeholders → **Loop**
2. Por stakeholder: **SerpAPI** → **Analista SSM** (4 etapas, Mundo 2)
3. Post-loop: Tentativo → CATWOE + DB inferida → Confirmado → Tabla Validación (10 cols, 4E) → Modelo final SIPMORE
4. **Responder a App** con JSON completo

### Convenciones SSM (Mundo 2)

- **Verbos prohibidos:** gestionar, optimizar, mejorar, resolver, fortalecer
- **Verbos válidos:** incrementar, agudizar, perpetuar, postergar, desabastecer, normalizar, invisibilizar, cronificar

### Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS v4 + shadcn/ui
- Despliegue objetivo: Vercel

### Tipos compartidos

Ver [`src/types/ssm.ts`](../src/types/ssm.ts).

### Variables de entorno

Ver [`.env.example`](../.env.example).
