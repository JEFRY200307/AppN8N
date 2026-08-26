import { NextResponse } from "next/server";
import { startSintesisColectiva } from "@/lib/ssm-client";
import type { SSMSintesisColectivaRequest } from "@/types/ssm";

export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SSMSintesisColectivaRequest;

    if (!body.fase1_result || typeof body.fase1_result !== "object") {
      return NextResponse.json(
        {
          status: "error",
          message: "fase1_result es obligatorio (respuesta de análisis individual)",
        },
        { status: 400 },
      );
    }

    const start = await startSintesisColectiva(body);

    if (start.immediateResult) {
      return NextResponse.json({
        mode: "sync",
        phase: "fase2",
        status: "success",
        result: start.immediateResult,
      });
    }

    if (!start.executionId) {
      return NextResponse.json(
        {
          status: "error",
          message:
            "El webhook no devolvió execution_id. Configura respuesta inmediata en el webhook de síntesis colectiva.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      mode: "async",
      phase: "fase2",
      status: "running",
      executionId: start.executionId,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error desconocido";
    const isTimeout =
      message.includes("abort") ||
      message.includes("Abort") ||
      error instanceof DOMException;

    return NextResponse.json(
      { status: "error", message },
      { status: isTimeout ? 504 : 502 },
    );
  }
}
