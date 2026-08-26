import { NextResponse } from "next/server";
import { startDefinitiva } from "@/lib/ssm-client";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { case_context: string; final_result: unknown };
    if (!body.final_result) return NextResponse.json({ status: "error", message: "final_result requerido" }, { status: 400 });
    const start = await startDefinitiva(body);
    if (start.immediateResult) return NextResponse.json({ mode: "sync", phase: "definitiva", status: "success", result: start.immediateResult });
    if (!start.executionId) return NextResponse.json({ status: "error", message: "Webhook F2g no devolvió execution_id" }, { status: 502 });
    return NextResponse.json({ mode: "async", phase: "definitiva", status: "running", executionId: start.executionId });
  } catch (error) {
    return NextResponse.json({ status: "error", message: error instanceof Error ? error.message : "Error desconocido" }, { status: 502 });
  }
}