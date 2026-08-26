# US-01 — Configurar contexto del caso

**Como** analista SSM  
**Quiero** definir o usar el contexto del caso de estudio  
**Para** orientar el pipeline n8n hacia la problemática territorial correcta

## Contexto

El workflow n8n acepta un campo opcional `case_context`. Si el body es `{}`, usa el default de **Región Puno 2024-2040** con las problemáticas predefinidas (friajes, minería informal, Titicaca, DCI, etc.).

## Criterios de aceptación

### CA-01: Default Puno
- [ ] Al abrir la app, el formulario muestra el texto de `DEFAULT_CASE_CONTEXT` de `src/types/ssm.ts`
- [ ] El usuario puede ejecutar análisis sin modificar nada (body mínimo `{}` equivalente)

### CA-02: Override personalizado
- [ ] El usuario puede editar el contexto en un `<Textarea>` multilínea
- [ ] El texto editado se envía como `case_context` en el POST
- [ ] Validación: mínimo 50 caracteres; máximo 4000 caracteres
- [ ] Si está vacío al enviar, se usa el default (no se envía string vacío)

### CA-03: Ayuda contextual
- [ ] Tooltip o texto de ayuda explica qué incluir: territorio, horizonte temporal, problemáticas estructurales
- [ ] Ejemplo visible: "Caso de estudio: REGION DE PUNO 2024-2040..."

### CA-04: Persistencia local (nice-to-have v1.1)
- [ ] Opcional: guardar borrador en `localStorage` bajo clave `ssm:case_context`

## Diseño UI (shadcn/ui)

```
┌─────────────────────────────────────────────┐
│ Contexto del caso                           │
│ ┌─────────────────────────────────────────┐ │
│ │ Caso de estudio: REGION DE PUNO...      │ │
│ │                                         │ │
│ └─────────────────────────────────────────┘ │
│ [Restaurar default Puno]                    │
└─────────────────────────────────────────────┘
```

Componentes: `Card`, `CardHeader`, `CardTitle`, `Textarea`, `Button` (variant outline)

## Payload generado

```json
{
  "case_context": "Caso de estudio: REGION DE PUNO 2024-2040..."
}
```

## Notas técnicas

- El nodo **Definir Caso** en n8n parsea este string y lo propaga a los 6 prompts GPT
- Los prompts operan en **Mundo 2**; la UI no debe usar verbos de gestión en labels de ayuda

## Definición de terminado

- Formulario funcional en `/` o `/analisis/nuevo`
- Tests manuales: default, override, validación de longitud
- Tipado: campo mapea a `SSMWebhookRequest['case_context']`
