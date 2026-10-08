import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/fields";
import MemberForm from "@/components/admin/MemberForm";
import { requireAdmin } from "@/lib/auth";
import { getMember } from "@/lib/data";
import { parseInteger } from "@/lib/form";

export default async function EditMemberPage(
  props: PageProps<"/admin/members/[id]">,
) {
  await requireAdmin();
  const id = parseInteger((await props.params).id, 1, 2_147_483_647);
  if (id === null) notFound();

  const member = await getMember(id);
  if (!member) notFound();

  return (
    <div>
      <PageHeader title="멤버 수정" description={member.name} />
      <div className="mt-8">
        <MemberForm member={member} />
      </div>
    </div>
  );
}
