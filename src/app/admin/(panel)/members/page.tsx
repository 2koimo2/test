import Image from "next/image";
import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import {
  ListRow,
  PageHeader,
  textButtonClass,
} from "@/components/admin/fields";
import { requireAdmin } from "@/lib/auth";
import { listMembers } from "@/lib/data";
import { deleteMember } from "../../actions";

export default async function AdminMembersPage() {
  await requireAdmin();
  const members = await listMembers();
  const activeCount = members.filter(
    (member) => member.status === "active",
  ).length;

  return (
    <div>
      <PageHeader
        title="멤버"
        description={`활동 중 ${activeCount}명 · 전체 ${members.length}명`}
        actionHref="/admin/members/new"
        actionLabel="멤버 추가"
      />
      {members.length === 0 ? (
        <p className="mt-10 text-sm text-black/60">아직 멤버가 없어요.</p>
      ) : (
        <ul className="border-b-[0.5px] border-black">
          {members.map((member) => (
            <ListRow
              key={member.id}
              href={`/admin/members/${member.id}`}
              title={member.name}
              thumb={
                <div className="relative aspect-[292/358.221] w-[60px] bg-[#d9d9d9]">
                  {member.photoUrl ? (
                    <Image
                      src={member.photoUrl}
                      alt=""
                      fill
                      sizes="60px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
              }
              badge={
                <span
                  className={`font-label text-[12px] ${member.status === "active" ? "text-accent-ink" : "text-black/50"}`}
                >
                  {member.status === "active" ? "활동 중" : "활동 종료"}
                </span>
              }
              meta={
                <>
                  {[
                    member.generation ? `${member.generation}기` : "",
                    member.grade ? `${member.grade}학년` : "",
                    member.role,
                    member.sns,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </>
              }
              actions={
                <>
                  <Link
                    href={`/admin/members/${member.id}`}
                    className={textButtonClass}
                  >
                    수정
                  </Link>
                  <form action={deleteMember}>
                    <input type="hidden" name="id" value={member.id} />
                    <DeleteButton
                      message={`'${member.name}' 멤버를 삭제할까요? 졸업·활동 종료라면 삭제 대신 '활동 종료'로 바꾸는 걸 추천해요.`}
                    />
                  </form>
                </>
              }
            />
          ))}
        </ul>
      )}
    </div>
  );
}
