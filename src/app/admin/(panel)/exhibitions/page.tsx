import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import { PageHeader } from "@/components/admin/fields";
import { requireAdmin } from "@/lib/auth";
import { listExhibitions } from "@/lib/data";
import { deleteExhibition } from "../../actions";

export default async function AdminExhibitionsPage() {
  await requireAdmin();
  const exhibitions = await listExhibitions();

  return (
    <div>
      <PageHeader
        title="전시"
        description="전시를 먼저 만든 뒤, 작품을 등록할 때 참여한 전시를 골라요."
        actionHref="/admin/exhibitions/new"
        actionLabel="전시 만들기"
      />
      {exhibitions.length === 0 ? (
        <p className="mt-10 text-sm text-muted">아직 전시가 없어요.</p>
      ) : (
        <ul className="mt-2">
          {exhibitions.map((exhibition) => (
            <li
              key={exhibition.id}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line py-4"
            >
              <div className="min-w-0 flex-1">
                <Link href={`/admin/exhibitions/${exhibition.id}`} className="font-medium hover:underline">
                  {exhibition.title}
                </Link>
                <p className="mt-1 text-sm text-muted">
                  {exhibition.year} · 작품 {exhibition.workCount}편
                </p>
              </div>
              <Link href={`/admin/exhibitions/${exhibition.id}`} className="text-sm transition-opacity hover:opacity-60">
                수정
              </Link>
              <form action={deleteExhibition}>
                <input type="hidden" name="id" value={exhibition.id} />
                <DeleteButton
                  message={`'${exhibition.title}' 전시를 삭제할까요? 소속 작품 ${exhibition.workCount}편은 지워지지 않고 '그 외 작품'으로 옮겨져요.`}
                />
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
