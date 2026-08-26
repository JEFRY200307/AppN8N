# ADR-0001: Next.js 15 App Router como framework frontend

**Estado:** Aceptado  
**Fecha:** 2025-06-23  
**Decisores:** Jefferson Flores

## Contexto

Se necesita una app web que:

- Consuma un webhook n8n con payloads JSON tipados
- Soporte operaciones largas (5–10 min) vía proxy server-side
- Se despliegue rápidamente en Vercel
- Use TypeScript end-to-end

Alternativas evaluadas: Vite + React SPA, Remix, Astro.

## Decisión

Adoptar **Next.js 15** con **App Router**, **TypeScript**, **src/** directory y **Turbopack** en dev.

## Justificación

| Criterio | Next.js 15 | Vite SPA |
|----------|------------|----------|
| API Routes nativas | ✅ | ❌ (requiere backend aparte) |
| Despliegue Vercel | ✅ Zero-config | ⚠️ Solo estático |
| Server Components | ✅ | ❌ |
| Ecosistema shadcn/ui | ✅ First-class | ✅ |

El App Router permite:

- Route Handlers en `app/api/` para proxy al webhook
- Server Components para layout estático
- Client Components solo donde hay interactividad (formularios, tabs)

## Consecuencias

**Positivas:**

- Un solo repo frontend + BFF ligero
- Tipos compartidos en `src/types/`
- ISR/SSR disponibles si se necesita SEO futuro

**Negativas:**

- Curva de aprendizaje App Router vs Pages Router
- Límites de timeout en Vercel requieren ADR-0005

## Estructura de carpetas acordada

```
src/
├── app/
│   ├── api/ssm/analyze/route.ts
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/          # shadcn
│   └── ssm/         # dominio SSM
├── lib/
│   └── ssm-client.ts
└── types/
    └── ssm.ts
```

## Referencias

- [Next.js 15 docs](https://nextjs.org/docs)
- Spec US-03
