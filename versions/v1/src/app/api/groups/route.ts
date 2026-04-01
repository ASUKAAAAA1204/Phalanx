import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth/store";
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

  const body = (await request.json()) as {
    action?: "create" | "join";
    name?: string;
    groupId?: string;
  };

  if (body.action === "create") {
    if (!body.name) {
      return NextResponse.json({ error: "Group name is required." }, { status: 400 });
    }

    const group = await createGroup(body.name, sessionUser.username);
    const spine = await readSpine();
    spine.groupId = group.id;
    await writeSpine(spine);
    return NextResponse.json({ group, groups: await listGroups() });
  }

  if (body.action === "join") {
    if (!body.groupId) {
      return NextResponse.json({ error: "Group id is required." }, { status: 400 });
    }

    const group = await joinGroup(body.groupId, sessionUser.username);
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
