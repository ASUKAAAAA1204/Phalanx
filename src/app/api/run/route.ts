import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth/store";
import { getAppState } from "@/lib/app-state";
import { runPayloadSchema } from "@/lib/api/schemas";
import { rerunFrom, runModule } from "@/lib/modules/runner";
import { readSpine, writeSpine } from "@/lib/spine/store";
import { RequiredModuleId } from "@/lib/spine/types";

export async function POST(request: NextRequest) {
  const sessionUser = await getCurrentSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "You must sign in before running modules." }, { status: 401 });
  }

  const parsed = runPayloadSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid run payload." }, { status: 400 });
  }

  const spine = await readSpine();

  if (parsed.data.action === "rerun-from") {
    const resetSpine = rerunFrom(spine, parsed.data.moduleId as RequiredModuleId);
    await writeSpine(resetSpine);
    return NextResponse.json(await getAppState());
  }

  if (parsed.data.action === "run-optional") {
    const updated = await runModule(spine, parsed.data.moduleId);
    await writeSpine(updated);
    return NextResponse.json(await getAppState());
  }

  const updated = await runModule(spine, spine.currentStep);
  await writeSpine(updated);
  return NextResponse.json(await getAppState());
}
