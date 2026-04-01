import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth/store";
import { getAppState } from "@/lib/app-state";
import { savePayloadSchema } from "@/lib/api/schemas";
import { formatHistoryTimestamp, normalizeSpine } from "@/lib/spine/format";
import { writeSpine } from "@/lib/spine/store";
import { SpineData } from "@/lib/spine/types";

export async function POST(request: NextRequest) {
  const sessionUser = await getCurrentSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "You must sign in before saving." }, { status: 401 });
  }

  const parsed = savePayloadSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid save payload." }, { status: 400 });
  }

  const normalized = normalizeSpine(parsed.data.spine as unknown as SpineData);
  const now = new Date().toISOString();
  normalized.lastModified = now;
  normalized.history = [
    `${formatHistoryTimestamp(now)} Saved by ${sessionUser.displayName}`,
    ...normalized.history
  ].slice(0, 24);

  await writeSpine(normalized);
  return NextResponse.json(await getAppState());
}
