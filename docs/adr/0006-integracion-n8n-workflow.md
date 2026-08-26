# ADR-0006: Integración con workflow n8n SSM

**Estado:** Aceptado  
**Fecha:** 2025-06-23

## Contexto

La lógica de negocio SSM (6 prompts GPT, SerpAPI, loops, consolidación) vive en **n8n Cloud**, no en Next.js.

La app es **cliente del workflow**, no reimplementación del pipeline.

## Arquitectura del workflow

```
Webhook App ───┐
Manual Trigger ┘
       │
       ▼
Definir Caso → Expandir Stakeholders → Loop
       │                                    │
       │    ┌───────────────────────────────┘
       │    ▼
       │  Buscar Noticias SerpAPI → Analista SSM (4 etapas, Mundo 2)
       │    │
       └──► (next batch) ◄──────────────────┘
       │
       ▼ (fin loop)
Tentativo → CATWOE + DB inferida + Modelo Inferido
       ▼
Confirmado (cruce tentativo vs inferido)
       ▼
Tabla Validación (10 cols, 4E reframed)
       ▼
Modelo Confirmado y Validado + SIPMORE + intervención
       ▼
Responder a App (JSON)
```

## Decisión

**Separación estricta de responsabilidades:**

| Capa | Responsabilidad |
|------|-----------------|
| **n8n** | Orquestación, LLM, SerpAPI, lógica SSM Mundo 2 |
| **Next.js** | UI, validación input, proxy HTTP, visualización |
| **Vercel** | Hosting estático + serverless BFF |

La app **no** llama OpenAI ni SerpAPI directamente en v1.

## Contrato HTTP

**Endpoint:** `POST /webhook/ssm-analysis`  
**Producción:** `https://jeffersonflores.app.n8n.cloud/webhook/ssm-analysis`

**Request mínimo:** `{}`  
**Request completo:** `{ case_context, stakeholders[] }`

**Response:** `SSMWebhookResponse` con `status: "completado" | "error"`

## Resiliencia en n8n (ya configurado)

- SerpAPI node: `onError: continueRegularOutput`
- Búsqueda fallida → análisis continúa con `sin_evidencia_externa`
- App debe mostrar esto como warning, no error fatal (US-06 F4)

## Convenciones Mundo 2 (invariantes del workflow)

**Verbos prohibidos en outputs GPT:** gestionar, optimizar, mejorar, resolver, fortalecer

**Verbos válidos:** incrementar, agudizar, perpetuar, postergar, desabastecer, normalizar, invisibilizar, cronificar

La UI debe **mostrar** estos verbos tal cual vienen del JSON, no "corregirlos".

## Credenciales (configuración manual n8n)

| Credencial | Nodos | Notas |
|------------|-------|-------|
| OpenAI | 6× GPT | Re-asignar si `autoAssignedCredentials` vacío |
| SerpAPI | Buscar Noticias | Query Auth: Name=`api_key`, Value=`<key>` |
| Alternativa Tavily | mismo nodo | POST `api.tavily.com/search` |

## Testing del contrato

1. **n8n manual trigger** con 1 stakeholder → validar JSON schema
2. **curl** al webhook producción con body mínimo
3. **Route Handler** local con `.env.local`
4. **UI** con fixture mock antes de integración real

## Consecuencias

- Cambios en prompts/nodos → solo n8n, no redeploy app (salvo tipos si schema cambia)
- Versionar workflow n8n export JSON en repo (`docs/n8n/` futuro)
- Dependencia de disponibilidad n8n Cloud

## Referencias

- Payload ejemplos en `docs/specs/US-03.md`, `US-04.md`
- Tipos: `src/types/ssm.ts`
