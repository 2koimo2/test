import { PageHeader } from "@/components/admin/fields";
import WorkForm from "@/components/admin/WorkForm";
import { requireAdmin } from "@/lib/auth";
import { listExhibitions } from "@/lib/data";

export default async function NewWorkPage() {
  await requireAdmin();
  const exhibitions = await listExhibitions();

  return (
    <div>
      <PageHeader title="작품 등록" />
      <div className="mt-8">
        <WorkForm exhibitions={exhibitions} />
      </div>
    </div>
  );
}
