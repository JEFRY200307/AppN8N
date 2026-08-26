"use client";

interface CatwoeTransformacionProps {
  T: string;
}

function parseT(T: string): { input: string; process: string; output: string } {
  // New format: "Entrada: X | Proceso: Y | Salida: Z"
  const pipeMatch = T.match(/Entrada:\s*(.+?)\s*\|\s*Proceso:\s*(.+?)\s*\|\s*Salida:\s*(.+)/i);
  if (pipeMatch) return { input: pipeMatch[1].trim(), process: pipeMatch[2].trim(), output: pipeMatch[3].trim() };
  // Legacy format: "De X a Y"
  const deMatch = T.match(/^De\s+(.+?)\s+a\s+(.+)$/i);
  if (deMatch) return { input: deMatch[1].trim(), process: `Transformar ${deMatch[1].trim()} en ${deMatch[2].trim()}`, output: deMatch[2].trim() };
  const parts = T.split(/\s+(?:a|→)\s+/i);
  if (parts.length >= 2) return { input: parts[0].trim(), process: T, output: parts[parts.length - 1].trim() };
  return { input: T, process: T, output: "" };
}

export function CatwoeTransformacion({ T }: CatwoeTransformacionProps) {
  const { input, process, output } = parseT(T);

  return (
    <div className="mt-2 flex flex-col items-stretch gap-0 sm:flex-row sm:items-stretch">
      {/* Input */}
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="mb-1 text-center text-[9px] font-bold uppercase tracking-widest text-blue-500">
          Entrada
        </p>
        <div className="flex-1 rounded-md border-2 border-blue-400 bg-blue-50 p-3 text-center dark:bg-blue-950/30">
          <p className="text-xs font-medium leading-snug text-blue-900 dark:text-blue-100">
            {input || "—"}
          </p>
        </div>
      </div>

      {/* Arrow */}
      <div className="flex items-center justify-center px-2 py-1">
        <svg width="28" height="16" viewBox="0 0 28 16" className="shrink-0">
          <path
            d="M0,8 L22,8 M14,2 L22,8 L14,14"
            stroke="#6366f1"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Transformation process */}
      <div className="flex min-w-0 flex-[1.4] flex-col">
        <p className="mb-1 text-center text-[9px] font-bold uppercase tracking-widest text-indigo-500">
          Proceso
        </p>
        <div className="flex-1 rounded-md border-2 border-indigo-400 bg-indigo-50 p-3 text-center dark:bg-indigo-950/30">
          <p className="text-xs font-medium leading-snug text-indigo-900 dark:text-indigo-100">
            {process || "—"}
          </p>
        </div>
      </div>

      {/* Arrow */}
      <div className="flex items-center justify-center px-2 py-1">
        <svg width="28" height="16" viewBox="0 0 28 16" className="shrink-0">
          <path
            d="M0,8 L22,8 M14,2 L22,8 L14,14"
            stroke="#6366f1"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Output */}
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="mb-1 text-center text-[9px] font-bold uppercase tracking-widest text-rose-500">
          Salida
        </p>
        <div className="flex-1 rounded-md border-2 border-rose-400 bg-rose-50 p-3 text-center dark:bg-rose-950/30">
          <p className="text-xs font-medium leading-snug text-rose-900 dark:text-rose-100">
            {output || "—"}
          </p>
        </div>
      </div>
    </div>
  );
}
