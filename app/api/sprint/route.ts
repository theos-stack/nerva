import { NextResponse } from "next/server";

import { generateSprintResult } from "@/lib/server/study-service";
import { validateSprintPayload } from "@/lib/server/validators";

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const validated = validateSprintPayload(payload);

  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  try {
    const result = await generateSprintResult(validated.data);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to build the study sprint.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
