# Visión general del producto

## Propósito

**App SSM** es una interfaz web que permite a analistas de sistemas blandos (investigadores, consultores, estudiantes de posgrado) ejecutar un análisis SSM **problemático (Mundo 2)** sobre un caso territorial — por defecto **Región Puno 2024-2040** — delegando el procesamiento pesado (26+ stakeholders × SerpAPI × 6 agentes GPT) a un workflow **n8n** en la nube.

## Usuario objetivo

| Persona | Necesidad |
|---------|-----------|
| **Analista SSM** | Configurar caso y stakeholders, lanzar análisis, revisar modelo validado |
| **Facilitador de taller** | Exportar resultados para sesiones de grupo |
| **Desarrollador/maintainer** | Integrar webhook, monitorear timeouts, desplegar en Vercel |

## Alcance v1 (MVP)

- Configurar contexto del caso (texto libre o default Puno)
- Seleccionar/editar lista de stakeholders (formato `ID | Rol | TipoMactor`)
- Ejecutar análisis vía proxy server-side (evitar timeout del navegador)
- Visualizar: modelo final, tabla de validación, stakeholders analizados, CATWOE meta
- Estados de carga con estimación de duración (5–10 min)
- Manejo de errores parciales (SerpAPI sin evidencia externa)

## Fuera de alcance v1

- Autenticación multi-usuario
- Historial persistente en BD propia (polling async n8n)
- Edición colaborativa del modelo en tiempo real
- Comparación entre corridas históricas

## Historias de usuario

| ID | Título | Prioridad |
|----|--------|-----------|
| [US-01](./US-01-configurar-caso.md) | Configurar contexto del caso | Must |
| [US-02](./US-02-seleccionar-stakeholders.md) | Seleccionar y editar stakeholders | Must |
| [US-03](./US-03-ejecutar-analisis.md) | Ejecutar análisis SSM | Must |
| [US-04](./US-04-visualizar-resultados.md) | Visualizar resultados del análisis | Must |
| [US-05](./US-05-exportar-datos.md) | Exportar JSON y reportes | Should |
| [US-06](./US-06-errores-y-timeout.md) | Manejo de errores y timeouts | Must |

## Criterios de aceptación globales

1. La app **nunca** llama al webhook n8n directamente desde el cliente (CORS + timeout).
2. Todos los payloads y respuestas están tipados con `SSMWebhookRequest` / `SSMWebhookResponse`.
3. La UI refleja el vocabulario Mundo 2 (verbos problemáticos, no de gestión).
4. Una corrida completa con 26 stakeholders debe completarse sin colgar la UI (loader + feedback).
5. Despliegue en Vercel con variables de entorno documentadas.

## Métricas de éxito

- Tiempo hasta primer byte de respuesta de la API Route < 2 s
- Tasa de éxito de corridas completas ≥ 95% (con workflow n8n activo)
- Usuario puede interpretar tabla de validación sin leer JSON crudo
