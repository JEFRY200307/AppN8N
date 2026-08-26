# ADR-0003: Contrato TypeScript compartido para SSM

**Estado:** Aceptado  
**Fecha:** 2025-06-23

## Contexto

El workflow n8n produce un JSON complejo con:

- 6 bloques anidados (`modelo_final`, `tabla_validacion`, etc.)
- Enums string (`Si`/`No`, `critico`/`severo`/`moderado`)
- Formato pipe para stakeholders en request

Sin tipos, la UI y el BFF divergen del contrato real del webhook.

## Decisión

Centralizar tipos en **`src/types/ssm.ts`** como **single source of truth** para:

- Route Handler (request/response)
- Client Components (props, state)
- Fixtures de desarrollo
- Documentación (specs referencian estos tipos)

## Tipos principales

| Tipo | Uso |
|------|-----|
| `SSMWebhookRequest` | Body POST hacia n8n |
| `SSMWebhookResponse` | Respuesta completa |
| `SSMFinalModel` | Panel resumen ejecutivo |
| `ValidationRow` | Tabla 10 columnas / 4E |
| `StakeholderAnalysis` | Detalle por actor |
| `StakeholderInput` | String pipe del request |

## Constantes de dominio

Incluir en el mismo archivo:

- `DEFAULT_CASE_CONTEXT` — Puno 2024-2040
- `DEFAULT_STAKEHOLDERS` — subset inicial (extensible a 26 en n8n)

## Validación runtime (recomendación v1.1)

Next.js no valida JSON en runtime. Opciones futuras:

- **Zod** schemas derivados de tipos (`zod-to-ts` o manual)
- Validar en Route Handler antes de retornar al cliente

v1: confianza en contrato n8n + tipos TS compile-time.

## Consecuencias

- Cambios en workflow n8n → actualizar `ssm.ts` + specs
- `Record<string, unknown>` para bloques aún no modelados (`modelo_confirmado`, `catwoe_meta`) hasta estabilizar schema

## Referencias

- `src/types/ssm.ts`
- Payload ejemplo en spec US-04
