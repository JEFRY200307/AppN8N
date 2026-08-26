import { NextResponse } from "next/server";
import { startSolFinal } from "@/lib/ssm-client";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { case_context: string; consenso_result: unknown; tabla_result: unknown };
    if (!body.consenso_result || !body.tabla_result) return NextResponse.json({ status: "error", message: "consenso_result y tabla_result requeridos" }, { status: 400 });
    const start = await startSolFinal(body);
    if (start.immediateResult) return NextResponse.json({ mode: "sync", phase: "sol-final", status: "success", result: start.immediateResult });
    if (!start.executionId) return NextResponse.json({ status: "error", message: "Webhook Sol-F2f no devolvió execution_id" }, { status: 502 });
    return NextResponse.json({ mode: "async", phase: "sol-final", status: "running", executionId: start.executionId });
  } catch (error) {
    return NextResponse.json({ status: "error", message: error instanceof Error ? error.message : "Error desconocido" }, { status: 502 });
  }
}