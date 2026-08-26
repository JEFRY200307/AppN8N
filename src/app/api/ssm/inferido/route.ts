import { NextResponse } from "next/server";
import { startInferido } from "@/lib/ssm-client";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { case_context: string; catwoe_result: unknown };
    if (!body.catwoe_result) return NextResponse.json({ status: "error", message: "catwoe_result requerido" }, { status: 400 });
    const start = await startInferido(body);
    if (start.immediateResult) return NextResponse.json({ mode: "sync", phase: "inferido", status: "success", result: start.immediateResult });
    if (!start.executionId) return NextResponse.json({ status: "error", message: "Webhook F2c no devolvió execution_id" }, { status: 502 });
    return NextResponse.json({ mode: "async", phase: "inferido", status: "running", executionId: start.executionId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ status: "error", message }, { status: 502 });
  }
}
