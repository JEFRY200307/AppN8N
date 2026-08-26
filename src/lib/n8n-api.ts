export type N8nExecutionStatus = "running" | "success" | "error" | "waiting";

export interface N8nExecutionPollResult {
  executionId: string;
  status: N8nExecutionStatus;
  finished: boolean;
  startedAt?: string;
  stoppedAt?: string;
  errorMessage?: string;
  result?: Record<string, unknown>;
}

type TaskRun = {
  data?: { main?: Array<Array<{ json?: unknown }>> };
  startTime?: number;
  executionTime?: number;
};

type RunData = Record<string, TaskRun[]>;

interface N8nExecutionResponse {
  id: string;
  finished: boolean;
  status: string;
  startedAt?: string;
  stoppedAt?: string;
  data?: {
    resultData?: {
      error?: { message?: string };
      runData?: RunData;
    };
  };
}

function getN8nApiBase(): string {
  return (
    process.env.N8N_API_URL?.replace(/\/$/, "") ||
    "https://jeffersonflores.app.n8n.cloud"
  );
}

function getN8nApiKey(): string {
  const key = process.env.N8N_API_KEY;
  if (!key) {
    throw new Error(
      "N8N_API_KEY no está configurada. Créala en n8n → Settings → n8n API.",
    );
  }
  return key;
}

function mapExecutionStatus(raw: string, finished: boolean): N8nExecutionStatus {
  if (!finished) return "running";
  if (raw === "success") return "success";
  if (raw === "error" || raw === "crashed") return "error";
  return "waiting";
}

function extractFromNode(
  runData: RunData,
  nodeName: string,
): Record<string, unknown> | undefined {
  const runs = runData[nodeName];
  if (!runs?.length) return undefined;

  const lastRun = runs[runs.length - 1];
  const items = lastRun?.data?.main?.[0];
  if (!items?.length) return undefined;

  if (items.length === 1) {
    const json = items[0]?.json;
    if (json && typeof json === "object" && !Array.isArray(json)) {
      return json as Record<string, unknown>;
    }
  }

  // Multiple items (one per stakeholder) → collect as array
  const arr = items.map((item) => item?.json).filter(Boolean);
  if (arr.length > 0) {
    return { stakeholders_analizados: arr };
  }
  return undefined;
}

export function extractExecutionResult(
  execution: N8nExecutionResponse,
): Record<string, unknown> | undefined {
  const runData = execution.data?.resultData?.runData;
  if (!runData) return undefined;

  const preferredNodes = [
    // F2g (ambas orientaciones)
    "Recopilar F2g",
    "Recopilar F2g Sol",
    // F2 solución
    "Recopilar F2f Sol",
    "Recopilar F2e Sol",
    "Recopilar F2d Sol",
    "Recopilar F2c Sol",
    "Recopilar F2b Sol",
    "Recopilar F2a Sol",
    "Recopilar Resultados Sol",
    // F2 problema
    "Recopilar F2a",
    "Recopilar F2b",
    "Recopilar F2c",
    "Recopilar F2d",
    "Recopilar F2e",
    "Recopilar F2f",
    // F1 y legacy
    "Recopilar Resultados",
    "Responder a App",
    "Responder una aplicación",
    "Respond to Webhook",
  ];

  for (const nodeName of preferredNodes) {
    const extracted = extractFromNode(runData, nodeName);
    if (extracted) return extracted;
  }

  for (const nodeName of Object.keys(runData)) {
    const extracted = extractFromNode(runData, nodeName);
    if (extracted) return extracted;
  }

  return undefined;
}

export async function fetchN8nExecution(
  executionId: string,
): Promise<N8nExecutionPollResult> {
  const response = await fetch(
    `${getN8nApiBase()}/api/v1/executions/${executionId}?includeData=true`,
    {
      headers: {
        Accept: "application/json",
        "X-N8N-API-KEY": getN8nApiKey(),
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(
      `n8n API respondió ${response.status}${text ? `: ${text.slice(0, 200)}` : ""}`,
    );
  }

  const execution = (await response.json()) as N8nExecutionResponse;
  const status = mapExecutionStatus(execution.status, execution.finished);
  const result =
    status === "success" ? extractExecutionResult(execution) : undefined;

  return {
    executionId,
    status,
    finished: execution.finished,
    startedAt: execution.startedAt,
    stoppedAt: execution.stoppedAt,
    errorMessage: execution.data?.resultData?.error?.message,
    result,
  };
}

export function parseWebhookStartResponse(
  data: Record<string, unknown>,
): { executionId?: string; immediateResult?: Record<string, unknown> } {
  const executionIdRaw =
    data.execution_id ?? data.executionId ?? data.executionID ?? data.id;

  const COMPLETED_PHASES = new Set([
    "tentativo_completado",
    "catwoe_completado",
    "inferido_completado",
    "consenso_completado",
    "tabla_completada",
    "final_completado",
    "sintesis_completada",
  ]);

  if (
    data.stakeholders_analizados ||
    data.modelo_final ||
    (typeof data.fase === "string" && COMPLETED_PHASES.has(data.fase)) ||
    data.status === "completado"
  ) {
    return { immediateResult: data };
  }

  if (executionIdRaw !== undefined && executionIdRaw !== null) {
    return { executionId: String(executionIdRaw) };
  }

  return {};
}
