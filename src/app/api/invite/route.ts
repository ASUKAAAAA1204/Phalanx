import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser, issueAccessKeyForUser } from "@/lib/auth/store";
import { invitePayloadSchema } from "@/lib/api/schemas";

export async function POST(request: NextRequest) {
  const sessionUser = await getCurrentSessionUser();
  if (!sessionUser || sessionUser.role !== "admin") {
    return NextResponse.json({ error: "Only administrators can issue access keys." }, { status: 403 });
  }

  const parsed = invitePayloadSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid invite payload." }, { status: 400 });
  }

  const issued = await issueAccessKeyForUser({
    username: parsed.data.username,
    displayName: parsed.data.displayName,
    role: parsed.data.role
  });

  return NextResponse.json(issued);
}
