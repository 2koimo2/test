"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { checkAdminPassword, hasAdminPassword } from "@/lib/password";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
} from "@/lib/session";

const MAX_ATTEMPTS = 5;

export type LoginState = { error?: string } | undefined;

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const secret = process.env.SESSION_SECRET;
  if (!secret || !(await hasAdminPassword())) {
    return {
      error:
        "관리자 비밀번호가 서버에 설정되지 않았어요. ADMIN_PASSWORD, SESSION_SECRET 환경변수를 확인해 주세요.",
    };
  }

  // 무차별 대입 방지: IP당 15분에 5번까지만 시도할 수 있어요.
  const requestHeaders = await headers();
  const ip =
    requestHeaders.get("x-forwarded-for")?.split(",")[0].trim() ||
    requestHeaders.get("x-real-ip") ||
    "unknown";
  const [attempt] = await query<{ attempts: number }>(
    "SELECT attempts FROM login_attempts WHERE ip = $1 AND window_start > now() - interval '15 minutes'",
    [ip],
  );
  if (attempt && attempt.attempts >= MAX_ATTEMPTS) {
    return { error: "시도 횟수를 넘었어요. 15분 뒤에 다시 시도해 주세요." };
  }

  const ok = await checkAdminPassword(formData.get("password"));

  if (!ok) {
    await query(
      `INSERT INTO login_attempts (ip, attempts, window_start) VALUES ($1, 1, now())
       ON CONFLICT (ip) DO UPDATE SET
         attempts = CASE WHEN login_attempts.window_start > now() - interval '15 minutes'
                         THEN login_attempts.attempts + 1 ELSE 1 END,
         window_start = CASE WHEN login_attempts.window_start > now() - interval '15 minutes'
                             THEN login_attempts.window_start ELSE now() END`,
      [ip],
    );
    return { error: "비밀번호가 맞지 않아요." };
  }

  await query("DELETE FROM login_attempts WHERE ip = $1", [ip]);
  const store = await cookies();
  store.set(SESSION_COOKIE, await createSessionToken(secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  redirect("/admin");
}

export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/admin/login");
}
