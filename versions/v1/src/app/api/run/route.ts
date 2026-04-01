import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth/store";
import { getAppState } from "@/lib/app-state";
import { rerunFrom, runModule } from "@/lib/modules/runner";
import { readSpine, writeSpine } from "@/lib/spine/store";
import { ModuleId, OPTIONAL_MODULES, RequiredModuleId } from "@/lib/spine/types";

export async function POST(request: NextRequest) {
  const sessionUser = await getCurrentSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "You must sign in before running modules." }, { status: 401 });
  }

  const body = (await request.json()) as {
    action?: "run-current" | "run-optional" | "rerun-from";
    moduleId?: ModuleId;
  };

  const spine = await readSpine();

  if (body.action === "rerun-from") {
    if (!body.moduleId) {
      return NextResponse.json({ error: "Missing rerun start module." }, { status: 400 });
    }

    const resetSpine = rerunFrom(spine, body.moduleId as RequiredModuleId);
    await writeSpine(resetSpine);
    return NextResponse.json(await getAppState());
  }

  if (body.action === "run-optional") {
    if (!body.moduleId || !OPTIONAL_MODULES.includes(body.moduleId as (typeof OPTIONAL_MODULES)[number])) {
      return NextResponse.json({ error: "Missing optional module id." }, { status: 400 });
    }

    const updated = await runModule(spine, body.moduleId);
    await writeSpine(updated);
    return NextResponse.json(await getAppState());
  }

  const updated = await runModule(spine, spine.currentStep);
  await writeSpine(updated);
  return NextResponse.json(await getAppState());
}
