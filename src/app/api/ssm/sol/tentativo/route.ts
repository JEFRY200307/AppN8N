import { NextResponse } from "next/server";
import { startSolTentativo } from "@/lib/ssm-client";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { case_context: string; stakeholders_analizados: unknown[] };
    if (!body.stakeholders_analizados) return NextResponse.json({ status: "error", message: "stakeholders_analizados requerido" }, { status: 400 });
    const start = await startSolTentativo(body);
    if (start.immediateResult) return NextResponse.json({ mode: "sync", phase: "sol-tentativo", status: "success", result: start.immediateResult });
    if (!start.executionId) return NextResponse.json({ status: "error", message: "Webhook Sol-F2a no devolvió execution_id" }, { status: 502 });
    return NextResponse.json({ mode: "async", phase: "sol-tentativo", status: "running", executionId: start.executionId });
  } catch (error) {
    return NextResponse.json({ status: "error", message: error instanceof Error ? error.message : "Error desconocido" }, { status: 502 });
  }
}