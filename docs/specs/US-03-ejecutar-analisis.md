# US-03 — Ejecutar análisis SSM

**Como** analista SSM  
**Quiero** lanzar el análisis completo contra el webhook n8n  
**Para** obtener el modelo problemático confirmado y validado

## Contexto crítico

Una corrida con 26 stakeholders implica:

- 26 búsquedas SerpAPI
- 26 invocaciones del Analista SSM (4 etapas c/u)
- 6 nodos consolidadores GPT post-loop

**Duración estimada: 5–10 minutos.** El navegador no puede mantener un `fetch` directo al webhook sin colgar.

## Criterios de aceptación

### CA-01: Proxy server-side (obligatorio)
- [ ] La UI llama `POST /api/ssm/analyze` (Next.js Route Handler)
- [ ] La Route Handler llama al webhook n8n con `SSM_WEBHOOK_URL` desde env
- [ ] Timeout configurable: `SSM_WEBHOOK_TIMEOUT_MS` default 600000 (10 min)
- [ ] **Prohibido:** `fetch` directo desde Client Component al dominio n8n.cloud

### CA-02: Estados de la UI
- [ ] **Idle:** botón "Ejecutar análisis SSM" habilitado si formulario válido
- [ ] **Loading:** botón deshabilitado + `Progress` indeterminado + mensaje rotativo:
  - "Definiendo caso y expandiendo stakeholders..."
  - "Analizando stakeholder X de N..."
  - "Consolidando modelo tentativo..."
  - "Validando fallas persistentes..."
- [ ] **Success:** navegar o expandir panel de resultados (US-04)
- [ ] **Error:** mensaje claro + opción reintentar

### CA-03: Payload completo
- [ ] Enviar `{ case_context, stakeholders }` según US-01 y US-02
- [ ] Content-Type: `application/json`
- [ ] Log server-side del status code n8n (sin loguear API keys)

### CA-04: Respuesta tipada
- [ ] Parsear JSON como `SSMWebhookResponse`
- [ ] Si `status === 'error'`, mostrar error del workflow
- [ ] Validar presencia mínima: `modelo_final`, `tabla_validacion`, `stakeholders_analizados`

### CA-05: Workflow n8n activo
- [ ] Documentar en UI: "El workflow debe estar **activado** en n8n Cloud"
- [ ] URL producción: `https://jeffersonflores.app.n8n.cloud/webhook/ssm-analysis`
- [ ] Diferenciar URL Test vs Production en tooltip de ayuda

## Secuencia técnica

```mermaid
sequenceDiagram
  participant U as Usuario
  participant UI as Client Component
  participant API as /api/ssm/analyze
  participant N8N as n8n Webhook

  U->>UI: Click Ejecutar
  UI->>API: POST { case_context, stakeholders }
  Note over API: timeout 10 min
  API->>N8N: POST webhook/ssm-analysis
  N8N-->>API: SSMWebhookResponse JSON
  API-->>UI: 200 + JSON
  UI->>U: Mostrar resultados
```

## Server Action vs Route Handler

**Decisión:** Route Handler (`app/api/ssm/analyze/route.ts`) — ver ADR-0002.

Razón: timeout explícito, streaming futuro, separación clara cliente/servidor.

## Errores esperados

| Código | Causa | UX |
|--------|-------|-----|
| 504 | Timeout Vercel/n8n | "Análisis excedió tiempo límite. Reduzca stakeholders." |
| 502 | n8n caído o workflow inactivo | "No se pudo conectar con n8n. Verifique workflow activo." |
| 422 | JSON inválido de n8n | "Respuesta inesperada del workflow." |

## Definición de terminado

- Corrida end-to-end con 2–3 stakeholders de prueba (< 2 min)
- Corrida completa 26 stakeholders en staging
- `.env.local` documentado en README raíz
