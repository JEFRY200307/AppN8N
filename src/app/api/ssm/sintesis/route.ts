import { NextResponse } from "next/server";

export const maxDuration = 60;

export async function POST() {
  return NextResponse.json({ status: "error", message: "Ruta legacy. Usa /api/ssm/catwoe en su lugar." }, { status: 410 });
}
