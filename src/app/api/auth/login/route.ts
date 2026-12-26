import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  isAuthGateEnabled,
  signSessionToken,
  validateCredentials,
} from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { username?: string; password?: string };
    const username = body.username ?? "";
    const password = body.password ?? "";

    if (!isAuthGateEnabled()) {
      const token = await signSessionToken(username || "demo");
      const res = NextResponse.json({ ok: true, username: username || "demo" });
      res.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }

    if (!validateCredentials(username, password)) {
      return NextResponse.json(
        { error: "Invalid login ID or password / 账号或密码不正确" },
        { status: 401 }
      );
    }

    const token = await signSessionToken(username.trim());
    const response = NextResponse.json({ ok: true, username: username.trim() });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
