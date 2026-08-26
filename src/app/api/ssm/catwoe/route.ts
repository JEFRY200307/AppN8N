import { NextResponse } from "next/server";
import { startCatwoe } from "@/lib/ssm-client";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { case_context: string; modelo_tentativo: unknown };
    if (!body.modelo_tentativo) return NextResponse.json({ status: "error", message: "modelo_tentativo requerido" }, { status: 400 });
    const start = await startCatwoe(body);
    if (start.immediateResult) return NextResponse.json({ mode: "sync", phase: "catwoe", status: "success", result: start.immediateResult });
    if (!start.executionId) return NextResponse.json({ status: "error", message: "Webhook F2b no devolvió execution_id" }, { status: 502 });
    return NextResponse.json({ mode: "async", phase: "catwoe", status: "running", executionId: start.executionId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ status: "error", message }, { status: 502 });
  }
}
