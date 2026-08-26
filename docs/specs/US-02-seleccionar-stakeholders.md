# US-02 — Seleccionar y editar stakeholders

**Como** analista SSM  
**Quiero** revisar, agregar, quitar y editar stakeholders del análisis  
**Para** controlar el alcance del loop n8n (cada stakeholder = 1 SerpAPI + 1 Analista SSM)

## Contexto

Cada stakeholder se envía como string con formato:

```
ID | Rol descriptivo | Dominante|Dominado
```

Ejemplo: `GORE-PUNO | Gobernador Regional de Puno | Dominante`

El workflow expande 26 stakeholders por defecto en el Code node de n8n; la app puede override con menos (más rápido) o más (más exhaustivo).

## Criterios de aceptación

### CA-01: Lista default
- [ ] La app carga `DEFAULT_STAKEHOLDERS` (8 mínimo documentado; extensible a 26 en n8n)
- [ ] Cada fila muestra: ID, Rol, Badge de tipo (Dominante/Dominado)

### CA-02: CRUD básico
- [ ] **Agregar** stakeholder: formulario con 3 campos → concatena al formato pipe
- [ ] **Editar** inline o modal
- [ ] **Eliminar** con confirmación
- [ ] **Reordenar** opcional (drag o botones ↑↓)

### CA-03: Validación de formato
- [ ] Cada línea debe tener exactamente 2 separadores `|`
- [ ] `tipo_mactor` solo acepta `Dominante` o `Dominado` (case-sensitive según n8n)
- [ ] ID único (no duplicar `stakeholder_id` antes del primer `|`)
- [ ] Mostrar error inline si formato inválido

### CA-04: Estimación de duración
- [ ] Contador visible: "N stakeholders → estimado 5–10 min (≈ N × 15–25 s)"
- [ ] Alerta si N > 30: "Corrida muy larga; considere reducir stakeholders"

### CA-05: Importar/exportar lista
- [ ] Pegar múltiples líneas desde clipboard (una por stakeholder)
- [ ] Exportar lista actual como `.txt` (Should, ver US-05)

## Diseño UI

```
┌──────────────────────────────────────────────────┐
│ Stakeholders (8)          [+ Agregar] [Pegar]   │
├──────────┬─────────────────────────┬─────────────┤
│ ID       │ Rol                     │ Tipo        │
│ GORE-PUNO│ Gobernador Regional...  │ [Dominante] │
│ ...      │ ...                     │ [Dominado]  │
└──────────┴─────────────────────────┴─────────────┘
⏱ Estimado: 8–12 minutos
```

Componentes: `Table`, `Badge`, `Button`, `Alert`, `Dialog` (para agregar)

## Payload generado

```json
{
  "stakeholders": [
    "GORE-PUNO | Gobernador Regional de Puno | Dominante",
    "AYMARA | Líder Aymara | Dominado"
  ]
}
```

## Respuesta esperada (por stakeholder)

Cada item en `stakeholders_analizados[]` incluye:

- `stakeholder_id`, `stakeholder_rol`, `tipo_mactor`
- `weltanschauung_problematica`, `sistema_relevante_problematico`
- `catwoe_problematico` (C, A, T, W, O, E)
- `modelo_conceptual_fallas[]`
- `fuentes_noticias[]` (de SerpAPI o vacío si falló)

## Notas Mundo 2

- Los roles dominantes/dominados alimentan el análisis de poder en el Analista SSM
- Si SerpAPI falla para un stakeholder, el workflow continúa con `sin_evidencia_externa`

## Definición de terminado

- Lista editable persistente en estado React (o URL state)
- Validación antes de habilitar botón "Ejecutar análisis"
- Tipado: `StakeholderInput[]` → `SSMWebhookRequest['stakeholders']`
