import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser, issueAccessKeyForUser } from "@/lib/auth/store";

export async function POST(request: NextRequest) {
  const sessionUser = await getCurrentSessionUser();
  if (!sessionUser || sessionUser.role !== "admin") {
    return NextResponse.json({ error: "Only administrators can issue access keys." }, { status: 403 });
  }

  const body = (await request.json()) as {
    username?: string;
    displayName?: string;
    role?: "admin" | "member";
  };

  if (!body.username) {
    return NextResponse.json({ error: "Username is required." }, { status: 400 });
  }

  const issued = await issueAccessKeyForUser({
    username: body.username,
    displayName: body.displayName,
    role: body.role ?? "member"
  });

  return NextResponse.json(issued);
}
