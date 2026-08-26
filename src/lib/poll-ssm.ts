import type { N8nExecutionPollResult } from "@/lib/n8n-api";

const POLL_INTERVAL_MS = 5000;
const MAX_POLL_MS = 45 * 60 * 1000;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function pollN8nExecution(
  executionId: string,
  onProgress?: (message: string) => void,
): Promise<Record<string, unknown>> {
  const started = Date.now();
  let attempt = 0;

  while (Date.now() - started < MAX_POLL_MS) {
    attempt += 1;
    const elapsedMin = Math.floor((Date.now() - started) / 60000);

    const response = await fetch(`/api/ssm/executions/${executionId}`, {
      cache: "no-store",
    });
    const data = (await response.json()) as N8nExecutionPollResult & {
      message?: string;
    };

    if (!response.ok) {
      throw new Error(data.message || `Error consultando ejecución ${executionId}`);
    }

    if (data.status === "running") {
      onProgress?.(
        `n8n ejecutando (id ${executionId.slice(0, 8)}…) — ${elapsedMin} min, intento ${attempt}`,
      );
      await sleep(POLL_INTERVAL_MS);
      continue;
    }

    if (data.status === "success") {
      if (data.result) return data.result;
      throw new Error(
        "La ejecución terminó pero no hay datos en el nodo de respuesta. Revisa 'Responder a App' en n8n.",
      );
    }

    throw new Error(data.errorMessage || "La ejecución falló en n8n");
  }

  throw new Error(
    "Tiempo máximo de espera agotado (45 min). Revisa Executions en n8n — puede seguir corriendo.",
  );
}

export interface StartJobResponse {
  mode: "async" | "sync";
  phase: "fase1" | "fase2";
  status: string;
  executionId?: string;
  result?: Record<string, unknown>;
  message?: string;
}

export async function runSSMJob(
  url: string,
  body: object,
  onProgress?: (message: string) => void,
): Promise<Record<string, unknown>> {
  onProgress?.("Iniciando workflow en n8n…");

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const text = await response.text();
  let data: StartJobResponse = {} as StartJobResponse;
  try {
    data = text ? (JSON.parse(text) as StartJobResponse) : ({} as StartJobResponse);
  } catch {
    throw new Error(
      `Respuesta inesperada del servidor (${response.status}): ${text.slice(0, 200)}`,
    );
  }

  if (!response.ok) {
    throw new Error(data.message || `Error HTTP ${response.status}`);
  }

  if (data.mode === "sync" && data.result) {
    return data.result;
  }

  if (data.mode === "async" && data.executionId) {
    onProgress?.("Workflow iniciado. Consultando progreso…");
    return pollN8nExecution(data.executionId, onProgress);
  }

  throw new Error(data.message || "Respuesta inesperada al iniciar el job");
}
