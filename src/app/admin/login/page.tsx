import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16 font-body">
      <div className="w-full max-w-sm">
        <Link href="/" aria-label="사이트 홈으로" className="inline-block">
          <Image src="/home/logo.svg" alt="" width={43} height={25} priority />
        </Link>
        <h1 className="mt-10 font-display text-[55px] leading-[1.2] tracking-[-0.04em]">
          관리자
        </h1>
        <p className="mt-2 text-[15px] font-light tracking-[-0.02em] text-black/60">
          동아리 임원만 들어올 수 있어요. 공용 비밀번호를 입력해 주세요.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
