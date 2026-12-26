import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  isAuthGateEnabled,
  verifySessionToken,
} from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const authEnabled = isAuthGateEnabled();
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  return NextResponse.json({
    authEnabled,
    authenticated: !authEnabled || Boolean(session),
    username: session?.username ?? (authEnabled ? null : "demo"),
  });
}
