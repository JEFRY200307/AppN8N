"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { formatStakeholders, validateStakeholders } from "@/lib/stakeholders";
import { runSSMJob } from "@/lib/poll-ssm";
import { StakeholderManager } from "@/components/ssm/stakeholder-manager";
import { ModeloConceptualDiagram } from "@/components/ssm/modelo-conceptual-diagram";
import { CatwoeTransformacion } from "@/components/ssm/catwoe-transformacion";
import { Fase2ResultView } from "@/components/ssm/fase2-result-view";
import {
  DEFAULT_CASE_CONTEXT,
  DEFAULT_STAKEHOLDERS,
  STORAGE_KEYS,
  type StakeholderRecord,
} from "@/types/ssm";

type AnyPhase = "idle" | "fase1" | "tentativo" | "catwoe" | "inferido" | "consenso" | "tabla" | "final" | "definitiva";

interface StakeholderAnalisis {
  stakeholder_id?: string;
  stakeholder_rol?: string;
  tipo_mactor?: string;
  weltanschauung_problematica?: string;
  sistema_relevante_problematico?: string;
  catwoe_problematico?: Record<string, string>;
  modelo_conceptual_fallas?: string[];
  relaciones_modelo_conceptual?: { de: number; hacia: number; descripcion: string }[];
  weltanschauung_solucion?: string;
  sistema_relevante_solucion?: string;
  catwoe_solucion?: Record<string, string>;
  modelo_conceptual_actividades_solucion?: string[];
  relaciones_modelo_conceptual_solucion?: { de: number; hacia: number; descripcion: string }[];
  fuentes_noticias?: string[];
}

function StakeholderCard({ item, index, orientation }: {
  item: StakeholderAnalisis;
  index: number;
  orientation: "problema" | "solucion";
}) {
  const catwoe = orientation === "problema" ? (item.catwoe_problematico ?? {}) : (item.catwoe_solucion ?? {});
  const actividades = orientation === "problema" ? (item.modelo_conceptual_fallas ?? []) : (item.modelo_conceptual_actividades_solucion ?? []);
  const relaciones = orientation === "problema" ? (item.relaciones_modelo_conceptual ?? []) : (item.relaciones_modelo_conceptual_solucion ?? []);
  const weltanschauung = orientation === "problema" ? item.weltanschauung_problematica : item.weltanschauung_solucion;
  const sistemaRelevante = orientation === "problema" ? item.sistema_relevante_problematico : item.sistema_relevante_solucion;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">#{index + 1}</Badge>
          <CardTitle className="text-base">{item.stakeholder_id ?? `Stakeholder ${index + 1}`}</CardTitle>
          {item.stakeholder_rol && <span className="text-sm text-muted-foreground">{" "}— {item.stakeholder_rol}</span>}
          {item.tipo_mactor && <Badge className="ml-auto">{item.tipo_mactor}</Badge>}
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {weltanschauung && (
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Weltanschauung (W)</p>
            <p className="text-sm">{weltanschauung}</p>
          </div>
        )}
        {sistemaRelevante && (
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Sistema Relevante {orientation === "problema" ? "Problemático" : "Orientado a la Solución"}
            </p>
            <p className="rounded-md bg-muted px-3 py-2 text-sm italic">{sistemaRelevante}</p>
          </div>
        )}
        {Object.keys(catwoe).length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">CATWOE</p>
            <div className="space-y-2">
              {(["C", "A", "T", "W", "O", "E"] as const).map((key) => {
                if (!catwoe[key]) return null;
                if (key === "T") return (
                  <div key="T">
                    <div className="flex items-start gap-3 rounded-md border bg-muted/30 px-3 py-2">
                      <span className="shrink-0 font-bold text-indigo-600">T:</span>
                      <span className="text-sm text-muted-foreground">{catwoe.T}</span>
                    </div>
                    <div className="mt-2 px-1"><CatwoeTransformacion T={catwoe.T} /></div>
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
          </div>
        )}
        {actividades.length > 0 && relaciones.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Modelo Conceptual</p>
            <ModeloConceptualDiagram actividades={actividades} relaciones={relaciones} />
          </div>
        )}
        {actividades.length > 0 && relaciones.length === 0 && (
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Modelo Conceptual</p>
            <ol className="space-y-1">
              {actividades.map((act, i) => (
                <li key={i} className="flex gap-2 text-sm">
                  <span className="shrink-0 font-semibold text-indigo-500">{i + 1}.</span>
                  <span>{act.replace(/^\d+\.\s*/, "")}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
        {item.fuentes_noticias && item.fuentes_noticias.length > 0 && (
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Fuentes</p>
            <ul className="space-y-0.5 text-xs text-muted-foreground">
              {item.fuentes_noticias.map((f, i) => <li key={i}>• {f}</li>)}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Fase1ResultView({ result, orientation }: {
  result: Record<string, unknown> | null;
  orientation: "problema" | "solucion";
}) {
  if (!result) return null;
  const items: StakeholderAnalisis[] = Array.isArray(result)
    ? (result as StakeholderAnalisis[])
    : Array.isArray((result as Record<string, unknown>).stakeholders_analizados)
    ? ((result as Record<string, unknown>).stakeholders_analizados as StakeholderAnalisis[])
    : [result as StakeholderAnalisis];
  if (!items.length) return (
    <pre className="max-h-[480px] overflow-auto rounded-md bg-muted p-4 text-xs">
      {JSON.stringify(result, null, 2)}
    </pre>
  );
  return (
    <div className="space-y-8">
      {items.map((item, idx) => (
        <StakeholderCard key={idx} item={item} index={idx} orientation={orientation} />
      ))}
    </div>
  );
}

interface FlowConfig {
  orientation: "problema" | "solucion";
  label: string;
  apiBase: string;
}

const PROB_CONFIG: FlowConfig = { orientation: "problema", label: "Problema", apiBase: "/api/ssm"     };
const SOL_CONFIG:  FlowConfig = { orientation: "solucion",  label: "Solución", apiBase: "/api/ssm/sol" };

function SSMFlowPanel({ caseContext, stakeholders, config }: {
  caseContext: string;
  stakeholders: StakeholderRecord[];
  config: FlowConfig;
}) {
  const [phase, setPhase]                 = useState<AnyPhase>("idle");
  const [error, setError]                 = useState<string | null>(null);
  const [statusMsg, setStatusMsg]         = useState<string | null>(null);
  const [activeTab, setActiveTab]         = useState<string>("fase1");
  const [fase1Result,      setFase1Result]      = useState<Record<string, unknown> | null>(null);
  const [tentativoResult,  setTentativoResult]  = useState<Record<string, unknown> | null>(null);
  const [catwoeResult,     setCatwoeResult]     = useState<Record<string, unknown> | null>(null);
  const [inferidoResult,   setInferidoResult]   = useState<Record<string, unknown> | null>(null);
  const [consensoResult,   setConsensoResult]   = useState<Record<string, unknown> | null>(null);
  const [tablaResult,      setTablaResult]      = useState<Record<string, unknown> | null>(null);
  const [finalResult,      setFinalResult]      = useState<Record<string, unknown> | null>(null);
  const [definitivaResult, setDefinitivaResult] = useState<Record<string, unknown> | null>(null);

  const isLoading = phase !== "idle";
  const { apiBase, orientation } = config;

  function extractStakeholders(result: Record<string, unknown> | null): unknown[] {
    if (!result) return [];
    if (Array.isArray(result)) return result as unknown[];
    if (Array.isArray(result.stakeholders_analizados)) return result.stakeholders_analizados as unknown[];
    return [result];
  }

  async function job(
    endpoint: string,
    body: object,
    phaseKey: AnyPhase,
    tab: string,
    doneMsg: string,
    setter: (r: Record<string, unknown>) => void,
  ) {
    setError(null);
    setPhase(phaseKey);
    setStatusMsg(`Ejecutando ${phaseKey}…`);
    try {
      const result = await runSSMJob(`${apiBase}${endpoint}`, body, setStatusMsg);
      setter(result);
      setActiveTab(tab);
      setStatusMsg(doneMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Error en ${phaseKey}`);
    } finally {
      setPhase("idle");
    }
  }

  async function runFase1() {
    setError(null);
    setFase1Result(null); setTentativoResult(null); setCatwoeResult(null);
    setInferidoResult(null); setConsensoResult(null); setTablaResult(null);
    setFinalResult(null); setDefinitivaResult(null);
    setPhase("fase1");
    setStatusMsg(`Iniciando análisis de ${stakeholders.length} stakeholders…`);
    try {
      const ep = orientation === "problema" ? "/analisis-individual" : "/analisis";
      const result = await runSSMJob(`${apiBase}${ep}`, {
        case_context: caseContext,
        stakeholders: formatStakeholders(stakeholders),
      }, setStatusMsg);
      setFase1Result(result);
      setActiveTab("fase1");
      setStatusMsg("Fase 1 completada.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error en fase 1");
    } finally {
      setPhase("idle");
    }
  }

  async function runTentativo() {
    if (!fase1Result) return;
    setTentativoResult(null); setCatwoeResult(null); setInferidoResult(null);
    setConsensoResult(null); setTablaResult(null); setFinalResult(null); setDefinitivaResult(null);
    await job("/tentativo", {
      case_context: caseContext,
      stakeholders_analizados: extractStakeholders(fase1Result),
    }, "tentativo", "tentativo", "F2a completado.", setTentativoResult);
  }

  async function runCatwoe() {
    if (!tentativoResult) return;
    setCatwoeResult(null); setInferidoResult(null); setConsensoResult(null);
    setTablaResult(null); setFinalResult(null); setDefinitivaResult(null);
    await job("/catwoe", {
      case_context: caseContext,
      modelo_tentativo: tentativoResult.modelo_tentativo ?? tentativoResult,
    }, "catwoe", "catwoe", "F2b completado.", setCatwoeResult);
  }

  async function runInferido() {
    if (!catwoeResult) return;
    setInferidoResult(null); setConsensoResult(null); setTablaResult(null);
    setFinalResult(null); setDefinitivaResult(null);
    await job("/inferido", {
      case_context: caseContext,
      catwoe_result: catwoeResult.catwoe_result ?? catwoeResult,
    }, "inferido", "inferido", "F2c completado.", setInferidoResult);
  }

  async function runConsenso() {
    if (!inferidoResult || !tentativoResult) return;
    setConsensoResult(null); setTablaResult(null); setFinalResult(null); setDefinitivaResult(null);
    await job("/consenso", {
      case_context: caseContext,
      modelo_tentativo: tentativoResult.modelo_tentativo ?? tentativoResult,
      modelo_inferido:  inferidoResult.inferido_result ?? inferidoResult,
    }, "consenso", "consenso", "F2d completado.", setConsensoResult);
  }

  async function runTabla() {
    if (!consensoResult) return;
    setTablaResult(null); setFinalResult(null); setDefinitivaResult(null);
    await job("/tabla", {
      case_context: caseContext,
      consenso_result: consensoResult.consenso_result ?? consensoResult,
    }, "tabla", "tabla", "F2e completado.", setTablaResult);
  }

  async function runFinal() {
    if (!tablaResult || !consensoResult) return;
    setFinalResult(null); setDefinitivaResult(null);
    await job("/final", {
      case_context: caseContext,
      consenso_result: consensoResult.consenso_result ?? consensoResult,
      tabla_result:    tablaResult.tabla_result ?? tablaResult,
    }, "final", "final", "F2f completado.", setFinalResult);
  }

  async function runDefinitiva() {
    if (!finalResult) return;
    setDefinitivaResult(null);
    await job("/definitiva", {
      case_context: caseContext,
      final_result: finalResult.final_result ?? finalResult,
    }, "definitiva", "definitiva", `✓ Análisis ${config.label} completado.`, setDefinitivaResult);
  }

  const canRun = {
    fase1:      validateStakeholders(stakeholders).length === 0,
    tentativo:  !!fase1Result && !isLoading,
    catwoe:     !!tentativoResult && !isLoading,
    inferido:   !!catwoeResult && !isLoading,
    consenso:   !!inferidoResult && !!tentativoResult && !isLoading,
    tabla:      !!consensoResult && !isLoading,
    final:      !!tablaResult && !!consensoResult && !isLoading,
    definitiva: !!finalResult && !isLoading,
  };

  const fase2Steps = [
    { label: "F2a — Tentativo",         p: "tentativo"  as AnyPhase, canRun: canRun.tentativo,  run: runTentativo,  done: tentativoResult  },
    { label: "F2b — CATWOE",            p: "catwoe"     as AnyPhase, canRun: canRun.catwoe,     run: runCatwoe,     done: catwoeResult     },
    { label: "F2c — Inferido",          p: "inferido"   as AnyPhase, canRun: canRun.inferido,   run: runInferido,   done: inferidoResult   },
    { label: "F2d — Consenso",          p: "consenso"   as AnyPhase, canRun: canRun.consenso,   run: runConsenso,   done: consensoResult   },
    { label: "F2e — Tabla Valid.",      p: "tabla"      as AnyPhase, canRun: canRun.tabla,      run: runTabla,      done: tablaResult      },
    { label: "F2f — Modelo Final",      p: "final"      as AnyPhase, canRun: canRun.final,      run: runFinal,      done: finalResult      },
    { label: "F2g — Def. Básica Conf.", p: "definitiva" as AnyPhase, canRun: canRun.definitiva, run: runDefinitiva, done: definitivaResult },
  ];

  const hasResults = !!(fase1Result || tentativoResult || catwoeResult || inferidoResult ||
    consensoResult || tablaResult || finalResult || definitivaResult);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Ejecutar análisis — {config.label}</CardTitle>
          <CardDescription>
            Modo async: cada paso devuelve un execution_id y se consulta hasta completar.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading && statusMsg && (
            <div className="flex items-start gap-2 rounded-md border bg-muted/40 p-3">
              <Loader2 className="mt-0.5 size-4 shrink-0 animate-spin" />
              <p className="text-sm text-muted-foreground">{statusMsg}</p>
            </div>
          )}
          {statusMsg && !error && !isLoading && (
            <Alert><AlertDescription>{statusMsg}</AlertDescription></Alert>
          )}
          {error && (
            <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" disabled={!canRun.fase1 || isLoading} onClick={runFase1} size="sm">
              {phase === "fase1" && <Loader2 className="mr-2 size-3 animate-spin" />}
              Fase 1 — Análisis individual
            </Button>
            {fase1Result && <Badge variant="outline" className="text-xs">✓ F1</Badge>}
          </div>

          <div className="rounded-md border p-3 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Fase 2 — 7 pasos secuenciales
            </p>
            <div className="flex flex-wrap gap-2">
              {fase2Steps.map(({ label, p, canRun: cr, run, done }) => (
                <Button key={p} type="button" size="sm" variant={done ? "outline" : "secondary"}
                  disabled={!cr || isLoading} onClick={run}>
                  {phase === p && <Loader2 className="mr-1 size-3 animate-spin" />}
                  {done && <span className="mr-1 text-green-600">✓</span>}
                  {label}
                </Button>
              ))}
            </div>
            {!fase1Result && (
              <p className="text-xs text-muted-foreground">Primero ejecuta Fase 1.</p>
            )}
          </div>
        </CardContent>
      </Card>

      {hasResults && (
        <Card>
          <CardHeader><CardTitle>Resultados — {config.label}</CardTitle></CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="flex-wrap h-auto gap-1">
                <TabsTrigger value="fase1"      disabled={!fase1Result}>Fase 1</TabsTrigger>
                <TabsTrigger value="tentativo"  disabled={!tentativoResult}>F2a</TabsTrigger>
                <TabsTrigger value="catwoe"     disabled={!catwoeResult}>F2b</TabsTrigger>
                <TabsTrigger value="inferido"   disabled={!inferidoResult}>F2c</TabsTrigger>
                <TabsTrigger value="consenso"   disabled={!consensoResult}>F2d</TabsTrigger>
                <TabsTrigger value="tabla"      disabled={!tablaResult}>F2e</TabsTrigger>
                <TabsTrigger value="final"      disabled={!finalResult}>F2f</TabsTrigger>
                <TabsTrigger value="definitiva" disabled={!definitivaResult}>F2g</TabsTrigger>
              </TabsList>
              <TabsContent value="fase1" className="mt-4">
                <Fase1ResultView result={fase1Result} orientation={orientation} />
              </TabsContent>
              <TabsContent value="tentativo" className="mt-4">
                {tentativoResult && (
                  <Fase2ResultView result={{ modelo_tentativo: tentativoResult.modelo_tentativo ?? tentativoResult }} />
                )}
              </TabsContent>
              <TabsContent value="catwoe" className="mt-4">
                {catwoeResult && (
                  <Fase2ResultView result={{ catwoe_result: catwoeResult.catwoe_result ?? catwoeResult }} />
                )}
              </TabsContent>
              <TabsContent value="inferido" className="mt-4">
                {inferidoResult && (
                  <Fase2ResultView result={{ inferido_result: inferidoResult.inferido_result ?? inferidoResult }} />
                )}
              </TabsContent>
              <TabsContent value="consenso" className="mt-4">
                {consensoResult && (
                  <Fase2ResultView result={{ consenso_result: consensoResult.consenso_result ?? consensoResult }} />
                )}
              </TabsContent>
              <TabsContent value="tabla" className="mt-4">
                {tablaResult && (
                  <Fase2ResultView result={{ tabla_result: tablaResult.tabla_result ?? tablaResult }} />
                )}
              </TabsContent>
              <TabsContent value="final" className="mt-4">
                {finalResult && (
                  <Fase2ResultView result={{ final_result: finalResult.final_result ?? finalResult }} />
                )}
              </TabsContent>
              <TabsContent value="definitiva" className="mt-4">
                {definitivaResult && (
                  <Fase2ResultView result={{ definitiva_result: definitivaResult.definitiva_result ?? definitivaResult }} />
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function SSMApp() {
  const [caseContext, setCaseContext] = useState(DEFAULT_CASE_CONTEXT);
  const [stakeholders, setStakeholders] = useState<StakeholderRecord[]>(DEFAULT_STAKEHOLDERS);

  useEffect(() => {
    try {
      const savedContext = localStorage.getItem(STORAGE_KEYS.caseContext);
      const savedStakeholders = localStorage.getItem(STORAGE_KEYS.stakeholders);
      if (savedContext) setCaseContext(savedContext);
      if (savedStakeholders) setStakeholders(JSON.parse(savedStakeholders) as StakeholderRecord[]);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { localStorage.setItem(STORAGE_KEYS.caseContext, caseContext); }, [caseContext]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.stakeholders, JSON.stringify(stakeholders)); }, [stakeholders]);

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Contexto del caso</CardTitle>
          <CardDescription>
            Compartido entre Orientado al Problema y Orientado a la Solución.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={caseContext}
            onChange={(e) => setCaseContext(e.target.value)}
            rows={5}
            className="font-mono text-sm"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => setCaseContext(DEFAULT_CASE_CONTEXT)}
          >
            Restaurar default La Libertad
          </Button>
        </CardContent>
      </Card>

      <StakeholderManager stakeholders={stakeholders} onChange={setStakeholders} />

      <Separator />

      <Tabs defaultValue="problema">
        <TabsList className="w-full">
          <TabsTrigger value="problema" className="flex-1">
            🔴 Orientado al Problema
          </TabsTrigger>
          <TabsTrigger value="solucion" className="flex-1">
            🟢 Orientado a la Solución
          </TabsTrigger>
        </TabsList>
        <TabsContent value="problema" className="mt-6">
          <SSMFlowPanel caseContext={caseContext} stakeholders={stakeholders} config={PROB_CONFIG} />
        </TabsContent>
        <TabsContent value="solucion" className="mt-6">
          <SSMFlowPanel caseContext={caseContext} stakeholders={stakeholders} config={SOL_CONFIG} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
