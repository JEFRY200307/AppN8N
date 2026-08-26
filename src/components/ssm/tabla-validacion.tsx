"use client";

interface FilaValidacion {
  N?: number;
  actividad?: string;
  existe_en_internet?: string;
  quien_lo_hace?: string;
  como_se_hace?: string;
  indicadores?: {
    eficiencia?: string;
    eficacia?: string;
    etica?: string;
    efectividad?: string;
  };
  culturalmente_factible?: string;
  sistemicamente_aceptable?: string;
  comentario?: string;
  valido?: string;
}

interface ResumenValidacion {
  total_actividades_evaluadas?: number;
  total_validas?: number;
  total_invalidas?: number;
  porcentaje_validez?: number;
  // legacy
  total_fallas_evaluadas?: number;
  total_validas_persistentes?: number;
  porcentaje_persistencia?: number;
}

interface TablaValidacionProps {
  filas: FilaValidacion[];
  resumen?: ResumenValidacion;
}

function validoBadge(val?: string) {
  const isYes = val?.toLowerCase().startsWith("si") || val?.toLowerCase() === "yes";
  return (
    <span
      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
        isYes
          ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
          : "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
      }`}
    >
      {val ?? "—"}
    </span>
  );
}

function criterioCell(val?: string) {
  if (!val) return <span className="text-muted-foreground">—</span>;
  const isYes = val.trim().toLowerCase().startsWith("si");
  // Captura justificación después de Si/No con cualquier separador (-, –, :, ,, .)
  const stripped = val.replace(/^(?:Si|Sí|No)\s*[,\-–:\.]\s*/i, "");
  const justificacion = stripped !== val ? stripped.trim() : undefined;
  return (
    <div className="min-w-[130px]">
      <span
        className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
          isYes
            ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
            : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
        }`}
      >
        {isYes ? "Sí" : "No"}
      </span>
      {justificacion && (
        <p className="mt-0.5 text-[10px] leading-snug text-muted-foreground">
          {justificacion}
        </p>
      )}
    </div>
  );
}

export function TablaValidacion({ filas, resumen }: TablaValidacionProps) {
  if (!filas?.length) return null;

  const total = resumen?.total_actividades_evaluadas ?? resumen?.total_fallas_evaluadas;
  const validas = resumen?.total_validas ?? resumen?.total_validas_persistentes;
  const invalidas = resumen?.total_invalidas;
  const pct = resumen?.porcentaje_validez ?? resumen?.porcentaje_persistencia;

  return (
    <div className="space-y-3">
      {resumen && (
        <div className="flex flex-wrap gap-4 text-sm">
          {total !== undefined && (
            <span className="font-medium">Total evaluadas: <strong>{total}</strong></span>
          )}
          {validas !== undefined && (
            <span className="font-medium text-red-600">Válidas: <strong>{validas}</strong></span>
          )}
          {invalidas !== undefined && (
            <span className="font-medium text-green-600">Inválidas: <strong>{invalidas}</strong></span>
          )}
          {pct !== undefined && (
            <span className="font-medium">Validez: <strong>{pct}%</strong></span>
          )}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border">
        <table className="min-w-full text-xs">
          <thead className="bg-muted/50">
            <tr>
              {["#", "Actividad", "En Internet", "Quién", "Cómo", "Eficiencia", "Eficacia", "Ética", "Efectividad", "Cultural", "Sistémico", "Comentario", "Válido"].map((h) => (
                <th key={h} className="border-b px-2 py-2 text-left font-semibold whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((fila, i) => (
              <tr key={i} className={i % 2 === 0 ? "bg-background" : "bg-muted/20"}>
                <td className="border-b px-2 py-2 text-center font-bold">{fila.N ?? i + 1}</td>
                <td className="border-b px-2 py-2 max-w-[160px]">{fila.actividad ?? "—"}</td>
                <td className="border-b px-2 py-2 text-center">{validoBadge(fila.existe_en_internet)}</td>
                <td className="border-b px-2 py-2 max-w-[120px]">{fila.quien_lo_hace ?? "—"}</td>
                <td className="border-b px-2 py-2 max-w-[140px]">{fila.como_se_hace ?? "—"}</td>
                <td className="border-b px-2 py-2 max-w-[120px] text-muted-foreground">{fila.indicadores?.eficiencia ?? "—"}</td>
                <td className="border-b px-2 py-2 max-w-[120px] text-muted-foreground">{fila.indicadores?.eficacia ?? "—"}</td>
                <td className="border-b px-2 py-2 max-w-[120px] text-muted-foreground">{fila.indicadores?.etica ?? "—"}</td>
                <td className="border-b px-2 py-2 max-w-[120px] text-muted-foreground">{fila.indicadores?.efectividad ?? "—"}</td>
                <td className="border-b px-2 py-2 max-w-[180px]">{criterioCell(fila.culturalmente_factible)}</td>
                <td className="border-b px-2 py-2 max-w-[180px]">{criterioCell(fila.sistemicamente_aceptable)}</td>
                <td className="border-b px-2 py-2 max-w-[140px] text-muted-foreground">{fila.comentario ?? "—"}</td>
                <td className="border-b px-2 py-2">{validoBadge(fila.valido)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
