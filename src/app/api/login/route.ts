import { NextRequest, NextResponse } from "next/server";
import { loginWithAccessKey } from "@/lib/auth/store";
import { getAppState } from "@/lib/app-state";
import { loginPayloadSchema } from "@/lib/api/schemas";

export async function POST(request: NextRequest) {
  const parsed = loginPayloadSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid login payload." }, { status: 400 });
  }

  const session = await loginWithAccessKey(parsed.data.username, parsed.data.accessKey);
  if (!session) {
    return NextResponse.json({ error: "Invalid username or access key." }, { status: 401 });
  }

  return NextResponse.json(await getAppState());
}
