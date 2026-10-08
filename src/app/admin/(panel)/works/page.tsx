import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import {
  ListRow,
  PageHeader,
  textButtonClass,
} from "@/components/admin/fields";
import FlatTape from "@/components/home/FlatTape";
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
        <p className="mt-10 text-sm text-black/60">
          아직 작품이 없어요. 첫 작품을 등록해 보세요.
        </p>
      ) : (
        <ul className="border-b-[0.5px] border-black">
          {works.map((work) => (
            <ListRow
              key={work.id}
              href={`/admin/works/${work.id}`}
              title={work.title}
              thumb={
                <div className="w-[120px] sm:w-[150px]">
                  <FlatTape work={work} width={150} />
                </div>
              }
              badge={
                work.featured ? (
                  <span className="inline-flex items-center gap-1.5 font-label text-[12px] text-accent-ink">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-accent"
                    />
                    대표
                  </span>
                ) : null
              }
              meta={
                <>
                  {work.category} · {work.year}
                  {work.exhibitionTitle
                    ? ` · ${work.exhibitionTitle}`
                    : " · 전시 없음"}
                  {work.videoUrl ? "" : " · 영상 링크 없음"}
                </>
              }
              actions={
                <>
                  <Link
                    href={`/admin/works/${work.id}`}
                    className={textButtonClass}
                  >
                    수정
                  </Link>
                  <form action={deleteWork}>
                    <input type="hidden" name="id" value={work.id} />
                    <DeleteButton
                      message={`'${work.title}' 작품을 삭제할까요? 되돌릴 수 없어요.`}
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
