import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import { PageHeader } from "@/components/admin/fields";
import { requireAdmin } from "@/lib/auth";
import { listWorks } from "@/lib/data";
import { deleteWork } from "../../actions";

export default async function AdminWorksPage() {
  await requireAdmin();
  const works = await listWorks();

  return (
    <div>
      <PageHeader
        title="작품"
        description={`등록된 작품 ${works.length}편`}
        actionHref="/admin/works/new"
        actionLabel="작품 등록"
      />
      {works.length === 0 ? (
        <p className="mt-10 text-sm text-muted">아직 작품이 없어요. 첫 작품을 등록해 보세요.</p>
      ) : (
        <ul className="mt-2">
          {works.map((work) => (
            <li
              key={work.id}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line py-4"
            >
              <div className="min-w-0 flex-1">
                <Link href={`/admin/works/${work.id}`} className="font-medium hover:underline">
                  {work.title}
                </Link>
                {work.featured ? (
                  <span className="ml-3 inline-flex items-center gap-1.5 text-xs text-muted">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                    대표
                  </span>
                ) : null}
                <p className="mt-1 text-sm text-muted">
                  {work.category} · {work.year}
                  {work.exhibitionTitle ? ` · ${work.exhibitionTitle}` : " · 전시 없음"}
                  {work.videoUrl ? "" : " · 영상 링크 없음"}
                </p>
              </div>
              <Link href={`/admin/works/${work.id}`} className="text-sm transition-opacity hover:opacity-60">
                수정
              </Link>
              <form action={deleteWork}>
                <input type="hidden" name="id" value={work.id} />
                <DeleteButton message={`'${work.title}' 작품을 삭제할까요? 되돌릴 수 없어요.`} />
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
