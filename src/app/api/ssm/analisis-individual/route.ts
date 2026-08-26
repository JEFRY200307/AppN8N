import { NextResponse } from "next/server";
import { startAnalisisIndividual } from "@/lib/ssm-client";
import { validateStakeholders } from "@/lib/stakeholders";
import { parseStakeholder } from "@/lib/stakeholders";
import type { SSMAnalisisIndividualRequest } from "@/types/ssm";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SSMAnalisisIndividualRequest;

    if (!body.stakeholders?.length) {
      return NextResponse.json(
        { status: "error", message: "stakeholders es obligatorio y no puede estar vacío" },
        { status: 400 },
      );
    }

    const records = body.stakeholders
      .map((line) => parseStakeholder(line))
      .filter((r): r is NonNullable<typeof r> => r !== null);

    const validationErrors = validateStakeholders(records);
    if (validationErrors.length > 0) {
      return NextResponse.json(
        { status: "error", message: validationErrors.join(" ") },
        { status: 400 },
      );
    }

    const start = await startAnalisisIndividual({
      case_context: body.case_context,
      stakeholders: body.stakeholders,
    });

    if (start.immediateResult) {
      return NextResponse.json({
        mode: "sync",
        phase: "fase1",
        status: "success",
        result: start.immediateResult,
      });
    }

    if (!start.executionId) {
      return NextResponse.json(
        {
          status: "error",
          message:
            "El webhook no devolvió execution_id. En n8n, configura el Webhook Fase 1 en 'Respond immediately' con body: {\"execution_id\": \"{{ $execution.id }}\", \"status\": \"started\"}",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      mode: "async",
      phase: "fase1",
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
