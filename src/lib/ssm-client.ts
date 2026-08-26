import {
  fetchN8nExecution,
  parseWebhookStartResponse,
} from "@/lib/n8n-api";
import type {
  SSMAnalisisIndividualRequest,
  SSMSintesisColectivaRequest,
} from "@/types/ssm";

const DEFAULT_START_TIMEOUT_MS = 15_000;

function getStartTimeoutMs(): number {
  const raw = process.env.SSM_WEBHOOK_START_TIMEOUT_MS;
  if (!raw) return DEFAULT_START_TIMEOUT_MS;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : DEFAULT_START_TIMEOUT_MS;
}

async function startN8nWebhook<TBody extends object>(
  url: string | undefined,
  envName: string,
  body: TBody,
  timeoutOverrideMs?: number,
): Promise<{ executionId?: string; immediateResult?: Record<string, unknown> }> {
  if (!url) throw new Error(`${envName} no está configurada en .env.local`);

  const timeoutMs = timeoutOverrideMs ?? getStartTimeoutMs();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const text = await response.text();
    let data: Record<string, unknown> = {};
    try {
      data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    } catch {
      if (!response.ok) throw new Error(`Webhook n8n respondió ${response.status}: ${text.slice(0, 200)}`);
    }
    if (!response.ok) throw new Error(`Webhook n8n respondió ${response.status}: ${text.slice(0, 200)}`);
    return parseWebhookStartResponse(data);
  } finally {
    clearTimeout(timeout);
  }
}

// ── Problema ──────────────────────────────────────────────────────────────────

export async function startAnalisisIndividual(body: SSMAnalisisIndividualRequest) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_FASE1_URL, "SSM_WEBHOOK_FASE1_URL", body);
}

export async function startSintesisColectiva(body: SSMSintesisColectivaRequest) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_FASE2_URL, "SSM_WEBHOOK_FASE2_URL", body, 280_000);
}

export async function startTentativo(body: { case_context: string; stakeholders_analizados: unknown[] }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_FASE2A_URL, "SSM_WEBHOOK_FASE2A_URL", body);
}

export async function startCatwoe(body: { case_context: string; modelo_tentativo: unknown }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_FASE2B_URL, "SSM_WEBHOOK_FASE2B_URL", body);
}

export async function startInferido(body: { case_context: string; catwoe_result: unknown }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_FASE2C_URL, "SSM_WEBHOOK_FASE2C_URL", body);
}

export async function startConsenso(body: { case_context: string; modelo_tentativo: unknown; modelo_inferido: unknown }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_FASE2D_URL, "SSM_WEBHOOK_FASE2D_URL", body);
}

export async function startTabla(body: { case_context: string; consenso_result: unknown }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_FASE2E_URL, "SSM_WEBHOOK_FASE2E_URL", body);
}

export async function startFinal(body: { case_context: string; consenso_result: unknown; tabla_result: unknown }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_FASE2F_URL, "SSM_WEBHOOK_FASE2F_URL", body);
}

// F2g — Definición Básica Confirmada y Validada (Problema)
export async function startDefinitiva(body: { case_context: string; final_result: unknown }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_FASE2G_URL, "SSM_WEBHOOK_FASE2G_URL", body);
}

// ── Solución ──────────────────────────────────────────────────────────────────

export async function startSolAnalisis(body: SSMAnalisisIndividualRequest) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_SOL_FASE1_URL, "SSM_WEBHOOK_SOL_FASE1_URL", body);
}

export async function startSolTentativo(body: { case_context: string; stakeholders_analizados: unknown[] }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_SOL_FASE2A_URL, "SSM_WEBHOOK_SOL_FASE2A_URL", body);
}

export async function startSolCatwoe(body: { case_context: string; modelo_tentativo: unknown }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_SOL_FASE2B_URL, "SSM_WEBHOOK_SOL_FASE2B_URL", body);
}

export async function startSolInferido(body: { case_context: string; catwoe_result: unknown }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_SOL_FASE2C_URL, "SSM_WEBHOOK_SOL_FASE2C_URL", body);
}

export async function startSolConsenso(body: { case_context: string; modelo_tentativo: unknown; modelo_inferido: unknown }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_SOL_FASE2D_URL, "SSM_WEBHOOK_SOL_FASE2D_URL", body);
}

export async function startSolTabla(body: { case_context: string; consenso_result: unknown }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_SOL_FASE2E_URL, "SSM_WEBHOOK_SOL_FASE2E_URL", body);
}

export async function startSolFinal(body: { case_context: string; consenso_result: unknown; tabla_result: unknown }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_SOL_FASE2F_URL, "SSM_WEBHOOK_SOL_FASE2F_URL", body);
}

export async function startSolDefinitiva(body: { case_context: string; final_result: unknown }) {
  return startN8nWebhook(process.env.SSM_WEBHOOK_SOL_FASE2G_URL, "SSM_WEBHOOK_SOL_FASE2G_URL", body);
}

export async function pollExecutionResult(executionId: string) {
  return fetchN8nExecution(executionId);
}