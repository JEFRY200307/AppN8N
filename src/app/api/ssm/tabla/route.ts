import { NextResponse } from "next/server";
import { startTabla } from "@/lib/ssm-client";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { case_context: string; consenso_result: unknown };
    if (!body.consenso_result) return NextResponse.json({ status: "error", message: "consenso_result requerido" }, { status: 400 });
    const start = await startTabla(body);
    if (start.immediateResult) return NextResponse.json({ mode: "sync", phase: "tabla", status: "success", result: start.immediateResult });
    if (!start.executionId) return NextResponse.json({ status: "error", message: "Webhook F2e no devolvió execution_id" }, { status: 502 });
    return NextResponse.json({ mode: "async", phase: "tabla", status: "running", executionId: start.executionId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ status: "error", message }, { status: 502 });
  }
}
