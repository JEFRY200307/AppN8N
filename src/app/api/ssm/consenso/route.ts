import { NextResponse } from "next/server";
import { startConsenso } from "@/lib/ssm-client";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { case_context: string; modelo_tentativo: unknown; modelo_inferido: unknown };
    if (!body.modelo_tentativo || !body.modelo_inferido) return NextResponse.json({ status: "error", message: "modelo_tentativo y modelo_inferido requeridos" }, { status: 400 });
    const start = await startConsenso(body);
    if (start.immediateResult) return NextResponse.json({ mode: "sync", phase: "consenso", status: "success", result: start.immediateResult });
    if (!start.executionId) return NextResponse.json({ status: "error", message: "Webhook F2d no devolvió execution_id" }, { status: 502 });
    return NextResponse.json({ mode: "async", phase: "consenso", status: "running", executionId: start.executionId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ status: "error", message }, { status: 502 });
  }
}
