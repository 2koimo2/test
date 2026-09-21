import { PageHeader } from "@/components/admin/fields";
import MemberForm from "@/components/admin/MemberForm";
import { requireAdmin } from "@/lib/auth";

export default async function NewMemberPage() {
  await requireAdmin();

  return (
    <div>
      <PageHeader title="멤버 추가" />
      <div className="mt-8">
        <MemberForm />
      </div>
    </div>
  );
}
