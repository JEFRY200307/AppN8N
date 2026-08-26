# ADR-0002: Route Handler como proxy BFF para webhook n8n

**Estado:** Aceptado  
**Fecha:** 2025-06-23

## Contexto

El webhook n8n (`https://jeffersonflores.app.n8n.cloud/webhook/ssm-analysis`):

- Acepta POST JSON
- Responde solo cuando termina todo el pipeline (5–10 min con 26 stakeholders)
- No debe exponerse directamente al browser (timeout, CORS, URL visible)

Alternativas:

1. **Client fetch directo** al webhook n8n
2. **Server Action** (`'use server'`)
3. **Route Handler** (`app/api/ssm/analyze/route.ts`)

## Decisión

Usar **Route Handler** como Backend-for-Frontend (BFF).

## Justificación

```typescript
// src/app/api/ssm/analyze/route.ts (patrón)
export async function POST(request: Request) {
  const body: SSMWebhookRequest = await request.json();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  const res = await fetch(process.env.SSM_WEBHOOK_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: controller.signal,
  });

  clearTimeout(timeout);
  // validar + retornar SSMWebhookResponse
}
```

| Aspecto | Route Handler | Server Action |
|---------|---------------|---------------|
| Timeout explícito AbortSignal | ✅ Natural | ⚠️ Menos claro |
| Reutilizable (curl, Postman) | ✅ | ❌ |
| Streaming futuro | ✅ | ⚠️ |
| Form actions | ❌ | ✅ |

Para este MVP el flujo es **una llamada POST → una respuesta JSON grande**; Route Handler es el patrón idiomático.

## Consecuencias

- Variable `SSM_WEBHOOK_URL` solo en servidor (nunca `NEXT_PUBLIC_`)
- Client Component llama `/api/ssm/analyze` con fetch o react-query
- Errores HTTP unificados (502, 504) — ver US-06

## Patrón futuro (v2): async + polling

Si timeout de Vercel es insuficiente:

1. n8n escribe resultado en Supabase/Postgres al final
2. Webhook responde `{ execution_id }` inmediatamente
3. App hace polling `GET /api/ssm/status/:id`

No implementar en v1; documentar como evolución.

## Referencias

- Spec US-03, US-06
- ADR-0005 (límites Vercel)
