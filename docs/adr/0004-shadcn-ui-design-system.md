# ADR-0004: shadcn/ui + Tailwind v4 como design system

**Estado:** Aceptado  
**Fecha:** 2025-06-23

## Contexto

La app presenta:

- Formularios (textarea, tablas editables)
- Estados de carga largos (progress, skeleton)
- Tablas densas (validación 10 columnas)
- Badges semánticos (gravedad, Dominante/Dominado, ODS)

Se requiere UI consistente, accesible y rápida de iterar sin diseñar desde cero.

## Decisión

**Tailwind CSS v4** + **shadcn/ui** (componentes copiados en repo, no npm black-box).

Componentes iniciales instalados:

`button`, `card`, `badge`, `table`, `textarea`, `progress`, `alert`, `skeleton`, `tabs`, `separator`, `scroll-area`

## Principios de diseño (Mundo 2 / analítico)

1. **Flat y legible** — priorizar lectura de fallas sobre decoración
2. **Jerarquía clara** — gravedad `critico` > `severo` > `moderado` con tokens semánticos
3. **Tablas scrollables** — datos densos en `ScrollArea` horizontal en móvil
4. **Sin verbos de gestión** en copy de UI (ver specs US-04)
5. **Loader honesto** — progress indeterminado + mensajes de etapa (no fake %)

## Tokens semánticos sugeridos

```tsx
// Gravedad (Badge variants custom)
critico  → destructive
severo   → default + border-orange
moderado → secondary

// Tipo mactor
Dominante → default
Dominado  → outline

// Validación
valido Si  → default
valido No  → secondary + opacity
```

## Alternativas descartadas

| Opción | Motivo descarte |
|--------|-----------------|
| Material UI | Bundle pesado, look genérico |
| Chakra | Menos alineado con Tailwind v4 |
| CSS modules puro | Más lento para tablas/forms |

## Baseline web

**Browser Support:** Baseline 2024 — componentes shadcn usan APIs modernas con graceful degradation.

## Consecuencias

- Componentes viven en `src/components/ui/` (propiedad del proyecto)
- Customización vía `globals.css` y CSS variables shadcn
- No instalar librerías de charts en v1 (tablas + badges suficientes)

## Referencias

- [shadcn/ui docs](https://ui.shadcn.com)
- Spec US-04 (layout)
