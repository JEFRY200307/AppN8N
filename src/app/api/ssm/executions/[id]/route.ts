import { NextResponse } from "next/server";
import { pollExecutionResult } from "@/lib/ssm-client";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const result = await pollExecutionResult(id);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ status: "error", message }, { status: 502 });
  }
}
