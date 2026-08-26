"use client";

import { useMemo } from "react";

interface Relacion {
  de: number;
  hacia: number;
  descripcion: string;
}

interface ModeloConceptualDiagramProps {
  actividades: string[];
  relaciones: Relacion[];
}

const NODE_RX = 62;
const NODE_RY = 26;
const FONT_SIZE = 11;
const MAX_LABEL_CHARS = 28;

function truncate(text: string, max: number) {
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
}

function actividadLabel(raw: string): string {
  // Strip leading "N. " pattern
  return truncate(raw.replace(/^\d+\.\s*/, ""), MAX_LABEL_CHARS);
}

function computeLayout(count: number, w: number, h: number) {
  const cx = w / 2;
  const cy = h / 2;
  const rx = w * 0.38;
  const ry = h * 0.38;
  return Array.from({ length: count }, (_, i) => {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2;
    return {
      x: cx + rx * Math.cos(angle),
      y: cy + ry * Math.sin(angle),
    };
  });
}

function arrowPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  rx: number,
  ry: number,
): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  // Approximate ellipse edge: find t where (ux*t)^2/rx^2 + (uy*t)^2/ry^2 = 1
  const t = 1 / Math.sqrt((ux * ux) / (rx * rx) + (uy * uy) / (ry * ry));

  const sx = x1 + ux * t;
  const sy = y1 + uy * t;
  const ex = x2 - ux * t;
  const ey = y2 - uy * t;

  // Slight curve
  const mx = (sx + ex) / 2 - uy * 18;
  const my = (sy + ey) / 2 + ux * 18;

  return `M${sx},${sy} Q${mx},${my} ${ex},${ey}`;
}

export function ModeloConceptualDiagram({
  actividades,
  relaciones,
}: ModeloConceptualDiagramProps) {
  const W = 700;
  const H = 520;

  const positions = useMemo(
    () => computeLayout(actividades.length, W, H),
    [actividades.length],
  );

  if (!actividades.length) return null;

  return (
    <div className="overflow-x-auto rounded-lg border bg-muted/20 p-2">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        style={{ maxWidth: W, display: "block", margin: "auto" }}
        aria-label="Modelo Conceptual — diagrama de actividades"
      >
        <defs>
          <marker
            id="arrow"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L0,6 L8,3 z" fill="#6366f1" />
          </marker>
        </defs>

        {/* Edges */}
        {relaciones.map((rel, i) => {
          const from = positions[rel.de - 1];
          const to = positions[rel.hacia - 1];
          if (!from || !to || rel.de === rel.hacia) return null;
          const d = arrowPath(from.x, from.y, to.x, to.y, NODE_RX, NODE_RY);
          return (
            <g key={i}>
              <path
                d={d}
                fill="none"
                stroke="#6366f1"
                strokeWidth={1.5}
                strokeOpacity={0.7}
                markerEnd="url(#arrow)"
              />
              <title>{rel.descripcion}</title>
            </g>
          );
        })}

        {/* Nodes */}
        {actividades.map((act, i) => {
          const pos = positions[i];
          if (!pos) return null;
          const label = actividadLabel(act);
          return (
            <g key={i} transform={`translate(${pos.x},${pos.y})`}>
              <ellipse
                rx={NODE_RX}
                ry={NODE_RY}
                fill="white"
                stroke="#6366f1"
                strokeWidth={1.8}
              />
              <text
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={FONT_SIZE}
                fill="#1e1b4b"
                fontFamily="system-ui, sans-serif"
              >
                <tspan x="0" dy="-6" fontWeight="700" fill="#6366f1">
                  {i + 1}
                </tspan>
                <tspan x="0" dy="14">
                  {label}
                </tspan>
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mt-1 text-center text-xs text-muted-foreground">
        Pasa el cursor sobre las flechas para ver la relación causal
      </p>
    </div>
  );
}
