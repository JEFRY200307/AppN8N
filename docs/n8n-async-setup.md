# Modo async — configuración n8n

Evita el error **524** cuando el workflow tarda varios minutos.

## 1. Webhook: responder al instante

En **Webhook Fase 1** y en el webhook de **síntesis colectiva**:

| Setting | Valor |
|---------|--------|
| **Respond** | **Immediately** (Respond immediately) |
| **Response Code** | 200 |
| **Response Body** | JSON abajo |

```json
{
  "execution_id": "{{ $execution.id }}",
  "status": "started"
}
```

El nodo **Responder a App** al final del flujo **sigue siendo necesario** — guarda el JSON final en la ejecución. La app lo recupera vía API, no vía HTTP del webhook.

## 2. API Key de n8n

1. n8n → **Settings** → **n8n API**
2. **Create an API key**
3. Copia en `.env.local`:

```env
N8N_API_KEY=tu_key_aqui
```

## 3. Republicar

Después de cambiar los webhooks → **Publicar** ambos workflows.

## 4. Flujo en la app

```
POST /api/ssm/analisis-individual  →  n8n responde en <1s con execution_id
GET  /api/ssm/executions/:id       →  poll cada 5s hasta success/error
```

## 5. Probar con pocos stakeholders

Con 65 stakeholders una corrida puede tardar 30+ min. Para depurar usa 2–3 en la tabla de la app.
