import { NextResponse } from "next/server";

import { generatePlannerResult } from "@/lib/server/study-service";
import { validatePlannerPayload } from "@/lib/server/validators";

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const validated = validatePlannerPayload(payload);

  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  try {
    const result = await generatePlannerResult(validated.data);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to build the revision plan.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
