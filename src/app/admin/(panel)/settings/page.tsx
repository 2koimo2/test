import { PageHeader } from "@/components/admin/fields";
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
    </div>
  );
}
