import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth/store";
import { groupPayloadSchema } from "@/lib/api/schemas";
import { createGroup, joinGroup, listGroups } from "@/lib/groups/store";
import { readSpine, writeSpine } from "@/lib/spine/store";

export async function GET() {
  return NextResponse.json(await listGroups());
}

export async function POST(request: NextRequest) {
  const sessionUser = await getCurrentSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "You must sign in before managing groups." }, { status: 401 });
  }

  const parsed = groupPayloadSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid group payload." }, { status: 400 });
  }

  if (parsed.data.action === "create") {
    const group = await createGroup(parsed.data.name, sessionUser.username);
    const spine = await readSpine();
    spine.groupId = group.id;
    await writeSpine(spine);
    return NextResponse.json({ group, groups: await listGroups() });
  }

  if (parsed.data.action === "join") {
    const group = await joinGroup(parsed.data.groupId, sessionUser.username);
    if (!group) {
      return NextResponse.json({ error: "Group not found." }, { status: 404 });
    }

    const spine = await readSpine();
    spine.groupId = group.id;
    await writeSpine(spine);
    return NextResponse.json({ group, groups: await listGroups() });
  }

  return NextResponse.json({ error: "Unsupported group action." }, { status: 400 });
}
