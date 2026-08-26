# US-04 — Visualizar resultados del análisis

**Como** analista SSM  
**Quiero** explorar el JSON estructurado del análisis en vistas legibles  
**Para** interpretar fallas validadas, CATWOE y puntos de intervención sin leer JSON crudo

## Secciones de la respuesta

La respuesta `SSMWebhookResponse` contiene 6 bloques principales:

1. `modelo_final` — Modelo Confirmado y Validado + SIPMORE
2. `tabla_validacion` — 10 columnas, criterios 4E reframed
3. `stakeholders_analizados[]` — Detalle por actor
4. `modelo_tentativo` — fallas comunes + complementarias
5. `modelo_confirmado` — cruce tentativo vs inferido
6. `catwoe_meta` — CATWOE del sistema problemático tentativo

## Criterios de aceptación

### CA-01: Resumen ejecutivo (hero)
- [ ] Título: `modelo_final.nombre_sistema_problematico`
- [ ] Badge de `gravedad_global`: critico | severo | moderado (colores semánticos)
- [ ] Lista de `fallas_validadas_persistentes` como chips o lista numerada
- [ ] Indicadores globales 4E en grid 2×2:
  - eficiencia_destructiva
  - eficacia_perpetuadora
  - violacion_etica
  - efectividad_de_largo_plazo

### CA-02: Tabla de validación
- [ ] Tabla scrollable con columnas: N, actividad, quien_lo_hace, valido, indicadores 4E
- [ ] Fila resaltada si `valido === 'Si'`
- [ ] Fila atenuada si `valido === 'No'`
- [ ] Footer con `resumen`: total evaluadas, válidas, inválidas, % persistencia
- [ ] Expandir fila para ver: como_se_hace, culturalmente_aceptable, sistemicamente_factible, comentario

### CA-03: Mapeo SIPMORE por subsistema
- [ ] Tabs o acordeón para S1_1 … S1_6:
  - minería, desarrollo social, agricultura, infraestructura, salud, educación
- [ ] Lista de fallas por subsistema desde `mapeo_fallas_por_subsistema`

### CA-04: Puntos de intervención
- [ ] Cards ordenadas por `prioridad` (alta → media → baja)
- [ ] Cada card: falla, razón, badge prioridad
- [ ] Nota: en Mundo 2, "intervención" significa **identificar dónde el sistema problemático puede ser perturbado**, no "mejorar"

### CA-05: Stakeholders analizados
- [ ] Lista expandible por `stakeholder_id`
- [ ] Al expandir: CATWOE (C/A/T/W/O/E), weltanschauung, fallas conceptuales
- [ ] Sección `fuentes_noticias`: badges con titulares SerpAPI o "sin evidencia externa"

### CA-06: Fallas descartadas
- [ ] Tabla secundaria: falla + motivo_descarte
- [ ] Explicar por qué no pasaron validación cultural/sistémica

### CA-07: ODS
- [ ] Badges con `alineacion_ODS[]` (ODS 1, ODS 3, etc.)

### CA-08: Navegación por tabs
- [ ] Tabs principales: Resumen | Validación | Stakeholders | Modelo | JSON crudo
- [ ] Tab JSON: `<ScrollArea>` con pretty-print para debugging

## Diseño UI (layout)

```
┌─────────────────────────────────────────────────────────┐
│ Modelo de Tarea Primaria Problemático...    [CRÍTICO]  │
│ Fallas validadas: • Postergar transferencias • ...      │
├─────────────────────────────────────────────────────────┤
│ [Resumen] [Validación] [Stakeholders] [SIPMORE] [JSON]  │
├─────────────────────────────────────────────────────────┤
│  (contenido del tab activo)                             │
└─────────────────────────────────────────────────────────┘
```

Componentes: `Tabs`, `Card`, `Badge`, `Table`, `ScrollArea`, `Separator`

## Vocabulario UI (Mundo 2)

| Evitar | Usar |
|--------|------|
| Mejorar sistema | Perturbar falla |
| Optimizar | Agudizar / perpetuar (al citar fallas) |
| Resolver problema | Validar persistencia de falla |
| Gestión | Análisis problemático |

## Definición de terminado

- Render completo con mock `SSMWebhookResponse` (Storybook o fixture)
- Render con respuesta real de n8n
- Responsive: tabla con scroll horizontal en móvil
- Accesibilidad: headers de tabla asociados, contraste badges gravedad
