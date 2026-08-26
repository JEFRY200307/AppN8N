import { NextResponse } from "next/server";
import { startTentativo } from "@/lib/ssm-client";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      case_context: string;
      stakeholders_analizados: unknown[];
    };

    if (!body.stakeholders_analizados?.length) {
      return NextResponse.json(
        { status: "error", message: "stakeholders_analizados es obligatorio" },
        { status: 400 },
      );
    }

    const start = await startTentativo(body);

    if (start.immediateResult) {
      return NextResponse.json({
        mode: "sync",
        phase: "tentativo",
        status: "success",
        result: start.immediateResult,
      });
    }

    if (!start.executionId) {
      return NextResponse.json(
        { status: "error", message: "El webhook F2a no devolvió execution_id." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      mode: "async",
      phase: "tentativo",
      status: "running",
      executionId: start.executionId,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    const isTimeout =
      message.includes("abort") || message.includes("Abort") || error instanceof DOMException;
    return NextResponse.json({ status: "error", message }, { status: isTimeout ? 504 : 502 });
  }
}
