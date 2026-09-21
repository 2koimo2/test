import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import { PageHeader } from "@/components/admin/fields";
import { requireAdmin } from "@/lib/auth";
import { listMembers } from "@/lib/data";
import { deleteMember } from "../../actions";

export default async function AdminMembersPage() {
  await requireAdmin();
  const members = await listMembers();
  const activeCount = members.filter((member) => member.status === "active").length;

  return (
    <div>
      <PageHeader
        title="멤버"
        description={`활동 중 ${activeCount}명 · 전체 ${members.length}명`}
        actionHref="/admin/members/new"
        actionLabel="멤버 추가"
      />
      {members.length === 0 ? (
        <p className="mt-10 text-sm text-muted">아직 멤버가 없어요.</p>
      ) : (
        <ul className="mt-2">
          {members.map((member) => (
            <li
              key={member.id}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line py-4"
            >
              <div className="min-w-0 flex-1">
                <Link href={`/admin/members/${member.id}`} className="font-medium hover:underline">
                  {member.name}
                </Link>
                <span
                  className={`ml-3 text-xs ${member.status === "active" ? "text-accent-ink" : "text-muted"}`}
                >
                  {member.status === "active" ? "활동 중" : "활동 종료"}
                </span>
                <p className="mt-1 text-sm text-muted">
                  {member.generation}기{member.role ? ` · ${member.role}` : ""}
                </p>
              </div>
              <Link href={`/admin/members/${member.id}`} className="text-sm transition-opacity hover:opacity-60">
                수정
              </Link>
              <form action={deleteMember}>
                <input type="hidden" name="id" value={member.id} />
                <DeleteButton
                  message={`'${member.name}' 멤버를 삭제할까요? 졸업·활동 종료라면 삭제 대신 '활동 종료'로 바꾸는 걸 추천해요.`}
                />
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
