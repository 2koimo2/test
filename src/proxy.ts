import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

// 1차 방어선: 로그인하지 않은 채 /admin 아래로 들어오면 로그인 화면으로 보냅니다.
// (실제 권한 검사는 각 페이지와 서버 액션 안의 requireAdmin()이 다시 합니다.)
export async function proxy(request: NextRequest) {
  const loggedIn = await verifySessionToken(
    request.cookies.get(SESSION_COOKIE)?.value,
    process.env.SESSION_SECRET,
  );
  const isLoginPage = request.nextUrl.pathname === "/admin/login";

  if (!loggedIn && !isLoginPage) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  if (loggedIn && isLoginPage) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
