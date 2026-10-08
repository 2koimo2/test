import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/fields";
import WorkForm from "@/components/admin/WorkForm";
import { requireAdmin } from "@/lib/auth";
import { getWork, listExhibitions } from "@/lib/data";
import { parseInteger } from "@/lib/form";

export default async function EditWorkPage(
  props: PageProps<"/admin/works/[id]">,
) {
  await requireAdmin();
  const id = parseInteger((await props.params).id, 1, 2_147_483_647);
  if (id === null) notFound();

  const [work, exhibitions] = await Promise.all([
    getWork(id),
    listExhibitions(),
  ]);
  if (!work) notFound();

  return (
    <div>
      <PageHeader title="작품 수정" description={work.title} />
      <div className="mt-8">
        <WorkForm work={work} exhibitions={exhibitions} />
      </div>
    </div>
  );
}
