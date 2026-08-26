"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CatwoeTransformacion } from "@/components/ssm/catwoe-transformacion";
import { TablaValidacion } from "@/components/ssm/tabla-validacion";

/* ─── Diagrama SVG genérico (nodos + flechas con relaciones por nombre) ─── */

const NODE_RX = 62;
const NODE_RY = 26;
const FONT_SIZE = 11;
const MAX_CHARS = 26;

function truncate(s: string, n: number) { return s.length > n ? s.slice(0, n - 1) + "…" : s; }

function circleLayout(count: number, W: number, H: number) {
  const cx = W / 2, cy = H / 2;
  const rx = W * 0.38, ry = H * 0.38;
  return Array.from({ length: count }, (_, i) => {
    const a = (2 * Math.PI * i) / count - Math.PI / 2;
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  });
}

function arrowPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / len, uy = dy / len;
  const t = 1 / Math.sqrt((ux * ux) / (NODE_RX * NODE_RX) + (uy * uy) / (NODE_RY * NODE_RY));
  const sx = x1 + ux * t, sy = y1 + uy * t;
  const ex = x2 - ux * t, ey = y2 - uy * t;
  const mx = (sx + ex) / 2 - uy * 18, my = (sy + ey) / 2 + ux * 18;
  return `M${sx},${sy} Q${mx},${my} ${ex},${ey}`;
}

interface SistemaRelacion { de: string; hacia: string; descripcion?: string; }

function SistemaModeloDiagram({ actividades, relaciones = [], titulo }: {
  actividades: string[];
  relaciones?: SistemaRelacion[];
  titulo?: string;
}) {
  const W = 700, H = 500;
  const positions = useMemo(() => circleLayout(actividades.length, W, H), [actividades.length]);
  const idx = useMemo(() => new Map(actividades.map((a, i) => [a, i])), [actividades]);

  if (!actividades.length) return null;

  const edges = relaciones
    .map(r => ({ from: idx.get(r.de) ?? -1, to: idx.get(r.hacia) ?? -1, desc: r.descripcion ?? "" }))
    .filter(e => e.from >= 0 && e.to >= 0 && e.from !== e.to);

  return (
    <div className="overflow-x-auto rounded-lg border bg-white dark:bg-muted/10 p-2">
      {titulo && (
        <p className="mb-1 text-center text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          {titulo}
        </p>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: W, display: "block", margin: "auto" }}>
        <defs>
          <marker id="f2arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#6366f1" />
          </marker>
        </defs>

        {edges.map((e, i) => {
          const from = positions[e.from]!, to = positions[e.to]!;
          return (
            <g key={i}>
              <path d={arrowPath(from.x, from.y, to.x, to.y)}
                fill="none" stroke="#6366f1" strokeWidth={1.5} strokeOpacity={0.7}
                markerEnd="url(#f2arrow)" />
              {e.desc && <title>{e.desc}</title>}
            </g>
          );
        })}

        {actividades.map((act, i) => {
          const pos = positions[i]!;
          return (
            <g key={i} transform={`translate(${pos.x},${pos.y})`}>
              <ellipse rx={NODE_RX} ry={NODE_RY} fill="white" stroke="#6366f1" strokeWidth={1.8} />
              <text textAnchor="middle" dominantBaseline="middle"
                fontSize={FONT_SIZE} fill="#1e1b4b" fontFamily="system-ui, sans-serif">
                <tspan x="0" dy="-6" fontWeight="700" fill="#6366f1">{i + 1}</tspan>
                <tspan x="0" dy="14">{truncate(act.replace(/^\d+\.\s*/, ""), MAX_CHARS)}</tspan>
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mt-1 text-center text-xs text-muted-foreground">
        {edges.length > 0 ? "Pasa el cursor sobre las flechas para ver la relación causal" : `${actividades.length} actividades identificadas`}
      </p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="rounded-md border">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:bg-muted/40"
      >
        {open ? <ChevronDown className="size-3" /> : <ChevronRight className="size-3" />}
        {title}
      </button>
      {open && <div className="px-3 pb-3 pt-1">{children}</div>}
    </div>
  );
}

function itemLabel(f: unknown): string {
  if (typeof f === "string") return f;
  if (f && typeof f === "object") {
    const o = f as Record<string, unknown>;
    return (o.actividad ?? o.falla ?? o.nombre ?? JSON.stringify(f)) as string;
  }
  return String(f);
}

function FallasList({ fallas }: { fallas: unknown[] }) {
  return (
    <ol className="space-y-1">
      {fallas.map((f, i) => (
        <li key={i} className="flex gap-2 text-sm">
          <span className="shrink-0 font-semibold text-indigo-500">{i + 1}.</span>
          <span>{itemLabel(f)}</span>
        </li>
      ))}
    </ol>
  );
}

function resolveRelaciones<T extends { de?: unknown; hacia?: unknown; descripcion?: string }>(
  raw: T[],
  actividades: string[],
): { de: string; hacia: string; descripcion?: string }[] {
  return raw.map((r) => ({
    de: typeof r.de === "number"
      ? (actividades[r.de - 1] ?? String(r.de))
      : String(r.de ?? ""),
    hacia: typeof r.hacia === "number"
      ? (actividades[r.hacia - 1] ?? String(r.hacia))
      : String(r.hacia ?? ""),
    descripcion: r.descripcion,
  }));
}

function ModeloTentativoView({ data }: { data: Record<string, unknown> }) {
  // problema: modelo_tentativo_consolidado + relaciones_logicas
  // solucion: actividades_solucion_tentativas + relaciones
  type ActividadComun = { actividad?: string; stakeholders_que_coinciden?: string[]; n_stakeholders?: number };
  type RelacionLogica = { de?: unknown; hacia?: unknown; descripcion?: string };

  const actividadesComunes = (data.actividades_comunes_identificadas as ActividadComun[]) ?? [];
  const modeloConsolidado =
    (data.modelo_tentativo_consolidado as string[]) ??
    (data.actividades_solucion_tentativas as string[]) ?? [];
  const rawRelaciones = (data.relaciones_logicas as RelacionLogica[]) ?? (data.relaciones as RelacionLogica[]) ?? [];
  const relaciones = resolveRelaciones(rawRelaciones, modeloConsolidado);
  const nombreSistema = data.nombre_sistema as string | undefined;

  // Build index for quick lookup (node number by activity name)
  const actIdx = new Map(modeloConsolidado.map((a, i) => [a, i + 1]));

  return (
    <div className="space-y-5">
      {nombreSistema && (
        <p className="rounded-md bg-amber-50 px-4 py-2 text-sm font-medium italic dark:bg-amber-950/30">
          {nombreSistema}
        </p>
      )}

      {/* Diagrama visual SVG */}
      {modeloConsolidado.length > 0 && (
        <SistemaModeloDiagram
          actividades={modeloConsolidado}
          relaciones={relaciones}
          titulo="Modelo Conceptual — Relaciones entre Actividades"
        />
      )}

      {/* Relaciones como tabla detallada */}
      {relaciones.length > 0 && (
        <Section title={`Relaciones lógicas (${relaciones.length})`}>
          <div className="space-y-2">
            {relaciones.map((r, i) => (
              <div key={i} className="rounded-md border bg-muted/10 px-3 py-2">
                <div className="flex flex-wrap items-center gap-1 text-xs">
                  <span className="rounded bg-amber-100 px-2 py-0.5 font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                    [{(modeloConsolidado.indexOf(r.de) + 1) || "?"}] {r.de}
                  </span>
                  <span className="text-muted-foreground">→</span>
                  <span className="rounded bg-indigo-100 px-2 py-0.5 font-medium text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300">
                    [{(modeloConsolidado.indexOf(r.hacia) + 1) || "?"}] {r.hacia}
                  </span>
                </div>
                {r.descripcion && <p className="mt-1 text-xs text-muted-foreground">{r.descripcion}</p>}
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Coincidencias por stakeholder */}
      {actividadesComunes.length > 0 && (
        <Section title="Coincidencias identificadas por stakeholder">
          <div className="space-y-2">
            {actividadesComunes.map((a, i) => (
              <div key={i} className="flex items-start gap-2 rounded border bg-muted/20 px-3 py-2">
                <span className="mt-0.5 shrink-0 text-xs font-bold text-indigo-500">{i + 1}.</span>
                <div className="min-w-0">
                  <p className="text-sm">{a.actividad ?? "—"}</p>
                  {(a.stakeholders_que_coinciden?.length ?? 0) > 0 && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {a.n_stakeholders} stakeholders: {a.stakeholders_que_coinciden?.join(", ")}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function CatwoeView({ data }: { data: Record<string, unknown> }) {
  // problema: catwoe anidado bajo catwoe_del_tentativo_problematico
  // solucion: letras C/A/T/W/O/E directamente en data
  const catwoe =
    (data.catwoe_del_tentativo_problematico as Record<string, string>) ??
    (typeof data.C === "string" || typeof data.A === "string"
      ? { C: data.C as string, A: data.A as string, T: data.T as string, W: data.W as string, O: data.O as string, E: data.E as string }
      : {});

  return (
    <div className="space-y-4">
      {!!(data.definicion_basica_inferida ?? data.definicion_basica_solucion) && (
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Definición Básica Inferida</p>
          <p className="rounded-md bg-indigo-50 px-3 py-2 text-sm italic dark:bg-indigo-950/30">
            {String(data.definicion_basica_inferida ?? data.definicion_basica_solucion)}
          </p>
        </div>
      )}

      {Object.keys(catwoe).length > 0 && (
        <Section title="CATWOE del Sistema Tentativo">
          <div className="space-y-2">
            {(["C", "A", "T", "W", "O", "E"] as const).map((k) => {
              if (!catwoe[k]) return null;
              if (k === "T") {
                return (
                  <div key="T">
                    <div className="flex items-start gap-3 rounded-md border bg-muted/30 px-3 py-2">
                      <span className="shrink-0 font-bold text-indigo-600">T:</span>
                      <span className="text-sm text-muted-foreground">{catwoe.T}</span>
                    </div>
                    <div className="mt-2 px-1">
                      <CatwoeTransformacion T={catwoe.T} />
                    </div>
                  </div>
                );
              }
              return (
                <div key={k} className="flex items-start gap-3 rounded-md border bg-muted/30 px-3 py-2">
                  <span className="shrink-0 font-bold text-indigo-600">{k}:</span>
                  <span className="text-sm">{catwoe[k]}</span>
                </div>
              );
            })}
          </div>
        </Section>
      )}
    </div>
  );
}

function InferidoView({ data }: { data: Record<string, unknown> }) {
  // problema: actividades + relaciones_logicas (o modelo_inferido_fallas legacy)
  // solucion: actividades_solucion_inferidas + relaciones
  type RelInferida = { de?: unknown; hacia?: unknown; descripcion?: string };
  const actividades =
    (data.actividades as string[]) ??
    (data.actividades_solucion_inferidas as string[]) ??
    (data.modelo_inferido_fallas as string[]) ?? [];
  const rawRelaciones =
    (data.relaciones_logicas as RelInferida[]) ??
    (data.relaciones as RelInferida[]) ?? [];
  const relaciones = resolveRelaciones(rawRelaciones, actividades);
  const nombreModelo = data.nombre_modelo as string | undefined;

  return (
    <div className="space-y-4">
      {nombreModelo && (
        <p className="rounded-md bg-blue-50 px-3 py-2 text-sm font-medium italic dark:bg-blue-950/30">
          {nombreModelo}
        </p>
      )}
      {!!data.justificacion && (
        <p className="text-sm text-muted-foreground">{String(data.justificacion)}</p>
      )}
      {!!(data.definicion_basica_inferida_solucion) && (
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Definición Básica Inferida de Solución</p>
          <p className="rounded-md bg-indigo-50 px-3 py-2 text-sm italic dark:bg-indigo-950/30">
            {String(data.definicion_basica_inferida_solucion)}
          </p>
        </div>
      )}
      {actividades.length > 0 && (
        <SistemaModeloDiagram
          actividades={actividades}
          relaciones={relaciones}
          titulo="Modelo Conceptual Inferido — desde Transformación T"
        />
      )}
      {relaciones.length > 0 && (
        <Section title={`Relaciones causales (${relaciones.length})`}>
          <div className="space-y-2">
            {relaciones.map((r, i) => (
              <div key={i} className="rounded-md border bg-muted/10 px-3 py-2">
                <div className="flex flex-wrap items-center gap-1 text-xs">
                  <span className="rounded bg-blue-100 px-2 py-0.5 font-medium text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                    [{(actividades.indexOf(r.de) + 1) || "?"}] {r.de}
                  </span>
                  <span className="text-muted-foreground">→</span>
                  <span className="rounded bg-indigo-100 px-2 py-0.5 font-medium text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300">
                    [{(actividades.indexOf(r.hacia) + 1) || "?"}] {r.hacia}
                  </span>
                </div>
                {r.descripcion && <p className="mt-1 text-xs text-muted-foreground">{r.descripcion}</p>}
              </div>
            ))}
          </div>
        </Section>
      )}
      {actividades.length > 0 && (
        <Section title={`Actividades inferidas (${actividades.length})`}>
          <FallasList fallas={actividades} />
        </Section>
      )}
    </div>
  );
}

function ConsensoView({ data }: { data: Record<string, unknown> }) {
  type ActDesc = { actividad?: string; falla?: string; justificacion?: string; motivo?: string };
  type RelCons = { de?: unknown; hacia?: unknown; descripcion?: string };

  const nombreModelo = data.nombre_modelo as string | undefined;
  // actividades_consenso es la lista final (nuevo schema); fallback al campo viejo
  const actividades = (data.actividades_consenso as string[]) ?? (data.fallas_finales_confirmadas as string[]) ?? [];
  const rawRelaciones =
    (data.relaciones_logicas as RelCons[]) ??
    (data.relaciones as RelCons[]) ?? [];
  const relaciones = resolveRelaciones(rawRelaciones, actividades);
  const ambos = (data.actividades_en_ambos_modelos as string[]) ?? (data.fallas_en_ambos_modelos as string[]) ?? [];
  const conservadas = (data.actividades_solo_tentativo_conservadas as string[]) ?? (data.fallas_solo_tentativo_conservadas as string[]) ?? [];
  const descartadas = (data.actividades_solo_tentativo_descartadas as ActDesc[]) ?? (data.fallas_solo_tentativo_descartadas as ActDesc[]) ?? [];
  const incorporadas = (data.actividades_incorporadas_del_inferido as ActDesc[]) ?? (data.fallas_anadidas_del_inferido as ActDesc[]) ?? [];
  const sintesis = (data.sintesis ?? data.sintesis_solucion) as string | undefined;

  return (
    <div className="space-y-4">
      {nombreModelo && (
        <p className="rounded-md bg-indigo-50 px-3 py-2 text-sm font-medium italic dark:bg-indigo-950/30">
          {nombreModelo}
        </p>
      )}
      {!!(data.descripcion ?? sintesis) && (
        <p className="text-sm text-muted-foreground">{String(data.descripcion ?? sintesis)}</p>
      )}

      {/* Diagrama visual de las actividades finales */}
      {actividades.length > 0 && (
        <SistemaModeloDiagram
          actividades={actividades}
          relaciones={relaciones}
          titulo="Modelo de Tarea Primaria de Consenso — Actividades"
        />
      )}

      {/* Relaciones causales */}
      {relaciones.length > 0 && (
        <Section title={`Relaciones causales (${relaciones.length})`}>
          <div className="space-y-2">
            {relaciones.map((r, i) => (
              <div key={i} className="rounded-md border bg-muted/10 px-3 py-2">
                <div className="flex flex-wrap items-center gap-1 text-xs">
                  <span className="rounded bg-indigo-100 px-2 py-0.5 font-medium text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300">
                    [{(actividades.indexOf(r.de) + 1) || "?"}] {r.de}
                  </span>
                  <span className="text-muted-foreground">→</span>
                  <span className="rounded bg-blue-100 px-2 py-0.5 font-medium text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                    [{(actividades.indexOf(r.hacia) + 1) || "?"}] {r.hacia}
                  </span>
                </div>
                {r.descripcion && <p className="mt-1 text-xs text-muted-foreground">{r.descripcion}</p>}
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Comparativa */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ambos.length > 0 && (
          <div className="rounded-md border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-950/20">
            <p className="mb-2 text-xs font-bold text-blue-600">En ambos modelos ({ambos.length})</p>
            <ul className="space-y-1">{ambos.map((f, i) => <li key={i} className="text-xs">• {itemLabel(f)}</li>)}</ul>
          </div>
        )}
        {incorporadas.length > 0 && (
          <div className="rounded-md border border-indigo-200 bg-indigo-50 p-3 dark:border-indigo-800 dark:bg-indigo-950/20">
            <p className="mb-2 text-xs font-bold text-indigo-600">Incorporadas del inferido ({incorporadas.length})</p>
            {incorporadas.map((f, i) => (
              <div key={i} className="mb-1">
                <p className="text-xs">• {f.actividad ?? f.falla}</p>
                {f.justificacion && <p className="text-[10px] text-muted-foreground pl-2">{f.justificacion}</p>}
              </div>
            ))}
          </div>
        )}
        {conservadas.length > 0 && (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950/20">
            <p className="mb-2 text-xs font-bold text-amber-600">Solo tentativo conservadas ({conservadas.length})</p>
            <ul className="space-y-1">{conservadas.map((f, i) => <li key={i} className="text-xs">• {itemLabel(f)}</li>)}</ul>
          </div>
        )}
        {descartadas.length > 0 && (
          <div className="rounded-md border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900/20">
            <p className="mb-2 text-xs font-bold text-gray-500">Descartadas ({descartadas.length})</p>
            {descartadas.map((f, i) => (
              <div key={i} className="mb-1">
                <p className="text-xs line-through text-muted-foreground">• {f.actividad ?? f.falla}</p>
                {f.motivo && <p className="text-[10px] text-muted-foreground pl-2">{f.motivo}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {actividades.length > 0 && (
        <Section title={`Actividades consenso (${actividades.length})`}>
          <FallasList fallas={actividades} />
        </Section>
      )}
    </div>
  );
}

function TablaView({ data }: { data: Record<string, unknown> }) {
  const filas = (data.tabla_validacion as []) ?? [];
  const resumen = (data.resumen as Record<string, number>) ?? undefined;

  return <TablaValidacion filas={filas} resumen={resumen} />;
}

function FinalView({ data }: { data: Record<string, unknown> }) {
  type RelFinal = { de?: unknown; hacia?: unknown; descripcion?: string };
  const actividades = ((data.actividades ?? data.actividades_solucion_confirmadas ?? data.fallas_validadas_persistentes ?? []) as unknown[]);
  const actividadesStr = actividades.map(itemLabel);
  const rawRelaciones =
    (data.relaciones_logicas as RelFinal[]) ??
    (data.relaciones as RelFinal[]) ?? [];
  const relaciones = resolveRelaciones(rawRelaciones, actividadesStr);
  const descartadas = (data.actividades_descartadas as Array<{ falla?: string; actividad?: string; motivo_descarte?: string }>) ?? [];

  return (
    <div className="space-y-5">
      {!!data.nombre_modelo && (
        <p className="text-sm font-medium text-muted-foreground">{String(data.nombre_modelo)}</p>
      )}

      {actividadesStr.length > 0 && (
        <SistemaModeloDiagram
          actividades={actividadesStr}
          relaciones={relaciones}
          titulo="Modelo de Tarea Primaria Confirmado y Validado"
        />
      )}

      {actividades.length > 0 && (
        <Section title={`Actividades validadas (${actividades.length})`}>
          <FallasList fallas={actividades} />
        </Section>
      )}

      {relaciones.length > 0 && (
        <Section title="Relaciones lógicas">
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-1 pr-2 font-semibold text-muted-foreground">De</th>
                  <th className="text-left py-1 pr-2 font-semibold text-muted-foreground">→</th>
                  <th className="text-left py-1 pr-2 font-semibold text-muted-foreground">Hacia</th>
                  <th className="text-left py-1 font-semibold text-muted-foreground">Descripción</th>
                </tr>
              </thead>
              <tbody>
                {relaciones.map((r, i) => (
                  <tr key={i} className="border-b border-muted/30">
                    <td className="py-1 pr-2">{r.de}</td>
                    <td className="py-1 pr-2 text-indigo-500">→</td>
                    <td className="py-1 pr-2">{r.hacia}</td>
                    <td className="py-1 text-muted-foreground">{r.descripcion ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      {descartadas.length > 0 && (
        <Section title={`Actividades descartadas (${descartadas.length})`}>
          <div className="space-y-1">
            {descartadas.map((f, i) => (
              <div key={i} className="text-xs text-muted-foreground">
                <span className="line-through">• {f.actividad ?? f.falla}</span>
                {f.motivo_descarte && (
                  <span className="ml-2 not-italic">({f.motivo_descarte})</span>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function DefinitivaView({ data }: { data: Record<string, unknown> }) {
  // solucion puede usar catwoe_solucion_confirmado o letras directas
  const catwoe =
    (data.catwoe_confirmado as Record<string, string>) ??
    (data.catwoe_solucion_confirmado as Record<string, string>) ??
    (typeof data.C === "string" || typeof data.A === "string"
      ? { C: data.C as string, A: data.A as string, T: data.T as string, W: data.W as string, O: data.O as string, E: data.E as string }
      : {});
  const definicion = String(data.definicion_basica_confirmada ?? data.definicion_basica_solucion_confirmada ?? "");
  const justificacion = String(data.justificacion ?? "");
  const nombreSistema = String(data.nombre_sistema ?? "");

  return (
    <div className="space-y-5">
      {nombreSistema && (
        <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">{nombreSistema}</p>
      )}

      {definicion && (
        <Section title="Definición Básica Confirmada y Validada">
          <p className="rounded-md border-l-4 border-indigo-400 bg-indigo-50 px-4 py-3 text-sm italic leading-relaxed dark:bg-indigo-950/30">
            {definicion}
          </p>
        </Section>
      )}

      {Object.keys(catwoe).length > 0 && (
        <Section title="CATWOE Confirmado">
          <div className="space-y-2">
            {(["C", "A", "T", "W", "O", "E"] as const).map((key) => {
              if (!catwoe[key]) return null;
              if (key === "T") return (
                <div key="T">
                  <div className="flex items-start gap-3 rounded-md border bg-muted/30 px-3 py-2">
                    <span className="shrink-0 font-bold text-indigo-600">T:</span>
                    <span className="text-sm text-muted-foreground">{catwoe.T}</span>
                  </div>
                  <div className="mt-2 px-1">
                    <CatwoeTransformacion T={catwoe.T} />
                  </div>
                </div>
              );
              return (
                <div key={key} className="flex items-start gap-3 rounded-md border bg-muted/30 px-3 py-2">
                  <span className="shrink-0 font-bold text-indigo-600">{key}:</span>
                  <span className="text-sm">{catwoe[key]}</span>
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {justificacion && (
        <Section title="Justificación">
          <p className="text-sm text-muted-foreground">{justificacion}</p>
        </Section>
      )}
    </div>
  );
}

interface Fase2ResultProps {
  result: Record<string, unknown> | null;
}

export function Fase2ResultView({ result }: Fase2ResultProps) {
  if (!result) return null;

  const r = result as Record<string, unknown>;

  // Detect which step this is based on the key present
  if (r.modelo_tentativo) {
    const data = r.modelo_tentativo as Record<string, unknown>;
    return (
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Modelo de Tarea Primaria Tentativo</CardTitle></CardHeader>
        <CardContent><ModeloTentativoView data={data} /></CardContent>
      </Card>
    );
  }

  if (r.catwoe_result) {
    const data = r.catwoe_result as Record<string, unknown>;
    return (
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">CATWOE + Definición Básica</CardTitle></CardHeader>
        <CardContent><CatwoeView data={data} /></CardContent>
      </Card>
    );
  }

  if (r.inferido_result) {
    const data = r.inferido_result as Record<string, unknown>;
    return (
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Modelo Conceptual Inferido</CardTitle></CardHeader>
        <CardContent><InferidoView data={data} /></CardContent>
      </Card>
    );
  }

  // F2c Sol usa "modelo_inferido" como clave raíz (no inferido_result)
  if (r.modelo_inferido) {
    const data = r.modelo_inferido as Record<string, unknown>;
    return (
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Modelo Conceptual Inferido</CardTitle></CardHeader>
        <CardContent><InferidoView data={data} /></CardContent>
      </Card>
    );
  }

  if (r.consenso_result) {
    const data = r.consenso_result as Record<string, unknown>;
    return (
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Modelo de Tarea Primaria de Consenso</CardTitle></CardHeader>
        <CardContent><ConsensoView data={data} /></CardContent>
      </Card>
    );
  }

  if (r.tabla_result) {
    const data = r.tabla_result as Record<string, unknown>;
    return (
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Tabla de Validación</CardTitle></CardHeader>
        <CardContent><TablaView data={data} /></CardContent>
      </Card>
    );
  }

  if (r.final_result) {
    const data = r.final_result as Record<string, unknown>;
    return (
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Modelo de Tarea Primaria Confirmado y Validado</CardTitle></CardHeader>
        <CardContent><FinalView data={data} /></CardContent>
      </Card>
    );
  }

  if (r.definitiva_result) {
    const data = r.definitiva_result as Record<string, unknown>;
    return (
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Definición Básica Confirmada y Validada</CardTitle></CardHeader>
        <CardContent><DefinitivaView data={data} /></CardContent>
      </Card>
    );
  }

  // Fallback: raw JSON
  return (
    <Card>
      <CardContent className="pt-4">
        <pre className="text-xs overflow-auto max-h-96">{JSON.stringify(result, null, 2)}</pre>
      </CardContent>
    </Card>
  );
}
