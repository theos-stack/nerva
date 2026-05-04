import { NextResponse } from "next/server";

import { generateLabResult } from "@/lib/server/study-service";
import { validateLabPayload } from "@/lib/server/validators";

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const validated = validateLabPayload(payload);

  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  try {
    const answer = await generateLabResult(validated.data);
    return NextResponse.json({ answer });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to generate the note lab output.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
