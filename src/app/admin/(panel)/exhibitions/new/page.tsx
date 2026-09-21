import ExhibitionForm from "@/components/admin/ExhibitionForm";
import { PageHeader } from "@/components/admin/fields";
import { requireAdmin } from "@/lib/auth";

export default async function NewExhibitionPage() {
  await requireAdmin();

  return (
    <div>
      <PageHeader title="전시 만들기" />
      <div className="mt-8">
        <ExhibitionForm />
      </div>
    </div>
  );
}
