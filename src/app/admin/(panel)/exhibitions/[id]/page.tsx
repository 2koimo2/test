import { notFound } from "next/navigation";
import ExhibitionForm from "@/components/admin/ExhibitionForm";
import { PageHeader } from "@/components/admin/fields";
import { requireAdmin } from "@/lib/auth";
import { getExhibition } from "@/lib/data";
import { parseInteger } from "@/lib/form";

export default async function EditExhibitionPage(
  props: PageProps<"/admin/exhibitions/[id]">,
) {
  await requireAdmin();
  const id = parseInteger((await props.params).id, 1, 2_147_483_647);
  if (id === null) notFound();

  const exhibition = await getExhibition(id);
  if (!exhibition) notFound();

  return (
    <div>
      <PageHeader title="전시 수정" description={exhibition.title} />
      <div className="mt-8">
        <ExhibitionForm exhibition={exhibition} />
      </div>
    </div>
  );
}
