# ADR-0005: Despliegue en Vercel y límites de timeout

**Estado:** Aceptado  
**Fecha:** 2025-06-23

## Contexto

El pipeline n8n puede tardar **5–10 minutos**. Vercel impone límites estrictos en Serverless Functions:

| Plan | maxDuration default | maxDuration máximo |
|------|---------------------|-------------------|
| Hobby | 10 s | 10 s |
| Pro | 15 s | **300 s (5 min)** |
| Enterprise | configurable | > 300 s |

Una corrida de 26 stakeholders **puede exceder 5 minutos** incluso en Pro.

## Decisión

**v1 — Despliegue Vercel Pro** con:

```json
// vercel.json
{
  "functions": {
    "src/app/api/ssm/analyze/route.ts": {
      "maxDuration": 300
    }
  }
}
```

**Estrategia operativa v1:**

1. Documentar que corridas > 5 min requieren **reducir stakeholders** (US-02)
2. Pruebas MVP con 3–8 stakeholders (< 3 min)
3. Monitorear duración real en n8n execution log

**v2 — Si timeout persiste:** patrón async (ADR-0002) con BD + polling.

## Variables de entorno en Vercel

| Variable | Entorno | Descripción |
|----------|---------|-------------|
| `SSM_WEBHOOK_URL` | Production | URL producción webhook |
| `SSM_WEBHOOK_TIMEOUT_MS` | Production | Default 300000 en Pro (≤ maxDuration) |

**No usar** `NEXT_PUBLIC_` para la URL del webhook.

## Pipeline CI/CD

```
git push main → Vercel build → next build --turbopack
```

Checklist pre-deploy:

- [ ] Workflow n8n **activado** en producción
- [ ] Credenciales OpenAI asignadas en 6 nodos GPT
- [ ] Credencial SerpAPI (Query Auth: `api_key`)
- [ ] Env vars en Vercel dashboard

## Región

Desplegar función en región cercana a n8n Cloud (US) si latencia lo justifica — configurable en Vercel Project Settings.

## Alternativas de hosting descartadas v1

| Hosting | Motivo |
|---------|--------|
| Railway / Fly long-running | Más setup; Vercel suficiente para MVP |
| Llamada directa browser→n8n | Timeout garantizado |

## Consecuencias

- Hobby plan **no viable** para análisis completo
- README debe advertir requisito Pro o reducir scope
- Considerar Edge Runtime **no** — fetch largo no es compatible

## Referencias

- [Vercel Function duration](https://vercel.com/docs/functions/routing/duration)
- Spec US-06
- ADR-0002
