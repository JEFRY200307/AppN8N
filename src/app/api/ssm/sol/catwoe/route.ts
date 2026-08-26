import { NextResponse } from "next/server";
import { startSolCatwoe } from "@/lib/ssm-client";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { case_context: string; modelo_tentativo: unknown };
    if (!body.modelo_tentativo) return NextResponse.json({ status: "error", message: "modelo_tentativo requerido" }, { status: 400 });
    const start = await startSolCatwoe(body);
    if (start.immediateResult) return NextResponse.json({ mode: "sync", phase: "sol-catwoe", status: "success", result: start.immediateResult });
    if (!start.executionId) return NextResponse.json({ status: "error", message: "Webhook Sol-F2b no devolvió execution_id" }, { status: 502 });
    return NextResponse.json({ mode: "async", phase: "sol-catwoe", status: "running", executionId: start.executionId });
  } catch (error) {
    return NextResponse.json({ status: "error", message: error instanceof Error ? error.message : "Error desconocido" }, { status: 502 });
  }
}