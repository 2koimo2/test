import { PageHeader } from "@/components/admin/fields";
import PasswordForm from "@/components/admin/PasswordForm";
import SettingsForm from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getSiteSettings();

  return (
    <div>
      <PageHeader
        title="사이트 정보"
        description="동아리 이름, 슬로건, 소개, 연락처를 바꿔요. 저장하면 사이트 전체에 바로 반영돼요."
      />
      <div className="mt-8">
        <SettingsForm settings={settings} />
      </div>

      <section aria-labelledby="password-heading" className="mt-16">
        <header className="border-b border-line pb-6">
          <h2 id="password-heading" className="text-xl font-bold tracking-tight">
            관리자 비밀번호
          </h2>
          <p className="mt-2 text-sm text-muted">
            임원들이 함께 쓰는 로그인 비밀번호를 바꿔요. 바꾸면 다른 곳에서 로그인한
            관리자는 새 비밀번호로 다시 로그인해야 해요.
          </p>
        </header>
        <div className="mt-8">
          <PasswordForm />
        </div>
      </section>
    </div>
  );
}
