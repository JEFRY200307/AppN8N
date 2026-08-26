# US-06 — Manejo de errores y timeouts

**Como** usuario de la app  
**Quiero** entender qué falló cuando el análisis no completa  
**Para** saber si debo reintentar, reducir stakeholders o revisar n8n

## Escenarios de fallo

### F1: Timeout (5–10+ min)
- **Causa:** Vercel Hobby limita funciones a 60s; Pro hasta 300s; corrida n8n puede ser 10 min
- **Mitigación v1:** Route Handler con `maxDuration` en Vercel Pro; o reducir stakeholders
- **Mitigación v2:** patrón async (webhook fire-and-forget + polling BD)

### F2: Workflow n8n inactivo
- **Síntoma:** 404 o timeout al webhook
- **UX:** Alert con link a n8n Cloud + checklist: "¿Switch activado? ¿URL producción?"

### F3: Credenciales OpenAI/SerpAPI en n8n
- **Síntoma:** JSON parcial o `status: error` del workflow
- **UX:** "Error en workflow n8n. Verifique credenciales OpenAI y SerpAPI."

### F4: SerpAPI falla por stakeholder
- **Comportamiento n8n:** `onError: continueRegularOutput` → análisis con `sin_evidencia_externa`
- **UX:** Badge amarillo en stakeholder afectado, no error global

### F5: JSON malformado
- **Causa:** n8n devuelve HTML de error en lugar de JSON
- **UX:** "Respuesta inválida del servidor de análisis"

## Criterios de aceptación

### CA-01: Errores de red
- [ ] Capturar `fetch failed`, `ECONNRESET`, timeout AbortSignal
- [ ] Mensaje user-friendly en español
- [ ] Botón "Reintentar" preserva formulario

### CA-02: Errores HTTP
- [ ] Mapear 502, 504, 422 a mensajes específicos (ver US-03)
- [ ] Mostrar `Alert` destructive con icono

### CA-03: Errores parciales SerpAPI
- [ ] No bloquear visualización de resultados
- [ ] Contador: "X de N stakeholders sin evidencia externa"

### CA-04: Logging server-side
- [ ] `console.error` en Route Handler con: timestamp, status, durationMs
- [ ] No loguear body completo (puede ser grande); sí loguear N stakeholders

### CA-05: Empty state
- [ ] Si usuario llega a `/resultados` sin datos, redirect a home con toast

## Configuración Vercel (referencia)

```json
// vercel.json (si Pro plan)
{
  "functions": {
    "src/app/api/ssm/analyze/route.ts": {
      "maxDuration": 300
    }
  }
}
```

Ver ADR-0005 para límites por plan.

## Definición de terminado

- Simular timeout con mock delay > timeout
- Simular 502 con URL webhook inválida en `.env.local`
- Documentar troubleshooting en README
