import Link from "next/link";
import Logo from "@/components/Logo";
import LoginForm from "./LoginForm";

export default function AdminLoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" aria-label="사이트 홈으로">
          <Logo />
        </Link>
        <h1 className="mt-10 text-2xl font-bold tracking-tight">관리자 로그인</h1>
        <p className="mt-2 text-sm text-muted">
          동아리 임원만 들어올 수 있어요. 공용 비밀번호를 입력해 주세요.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
