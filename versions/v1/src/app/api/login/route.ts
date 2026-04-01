import { NextRequest, NextResponse } from "next/server";
import { loginWithAccessKey } from "@/lib/auth/store";
import { getAppState } from "@/lib/app-state";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    username?: string;
    accessKey?: string;
  };

  if (!body.username || !body.accessKey) {
    return NextResponse.json({ error: "Username and access key are required." }, { status: 400 });
  }

  const session = await loginWithAccessKey(body.username, body.accessKey);
  if (!session) {
    return NextResponse.json({ error: "Invalid username or access key." }, { status: 401 });
  }

  return NextResponse.json(await getAppState());
}
