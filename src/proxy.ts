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
  // 이미 로그인했으면 로그인 화면에서 /admin으로 보내는 일은 로그인 페이지가 직접 합니다.
  // (비밀번호를 바꿔 무효가 된 세션은 DB를 봐야 알 수 있어서, 여기서 보내면 무한 이동이 생겨요.)
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
