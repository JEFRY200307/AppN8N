# US-05 — Exportar datos y reportes

**Como** facilitador de taller SSM  
**Quiero** exportar los resultados del análisis  
**Para** usarlos en sesiones presenciales, informes o integraciones externas

## Criterios de aceptación

### CA-01: Exportar JSON completo
- [ ] Botón "Descargar JSON" genera archivo `ssm-puno-{fecha}.json`
- [ ] Contenido: respuesta completa `SSMWebhookResponse` sin transformar
- [ ] Nombre archivo incluye timestamp ISO corto

### CA-02: Exportar stakeholders (input)
- [ ] Botón "Exportar stakeholders" → `.txt` una línea por stakeholder
- [ ] Formato pipe compatible con re-import (US-02)

### CA-03: Copiar al portapapeles
- [ ] "Copiar JSON" con feedback toast "Copiado"
- [ ] "Copiar fallas validadas" como lista markdown

### CA-04: Exportar tabla de validación CSV (Should)
- [ ] Columnas: N, actividad, quien_lo_hace, valido, eficiencia, eficacia, etica, efectividad
- [ ] Encoding UTF-8 con BOM para Excel en español

### CA-05: Imprimir / PDF (Could v2)
- [ ] Vista print-friendly del resumen ejecutivo
- [ ] `@media print` oculta navegación y botones

## Privacidad

- Los exports son locales (client-side download); no se suben a servidor propio en v1
- Advertir si `fuentes_noticias` contiene datos de SerpAPI con atribución

## Definición de terminado

- JSON download funcional en Chrome y Firefox
- CSV opcional implementado o documentado como backlog
