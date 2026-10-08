import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminAuth } from "./password";
import { SESSION_COOKIE, sessionIssuedAt, verifySessionToken } from "./session";

export async function isAdmin() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token || !(await verifySessionToken(token, process.env.SESSION_SECRET))) {
    return false;
  }
  // 비밀번호를 바꾸기 전에 로그인한 세션은 더 이상 쓸 수 없어요.
  const auth = await getAdminAuth();
  return !auth || sessionIssuedAt(token) >= auth.changedAt;
}

// 서버 액션은 URL로 직접 POST해도 실행되므로, 모든 액션/페이지 맨 앞에서 호출합니다.
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
