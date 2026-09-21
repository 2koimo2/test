import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySessionToken } from "./session";

export async function isAdmin() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value, process.env.SESSION_SECRET);
}

// 서버 액션은 URL로 직접 POST해도 실행되므로, 모든 액션/페이지 맨 앞에서 호출합니다.
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
