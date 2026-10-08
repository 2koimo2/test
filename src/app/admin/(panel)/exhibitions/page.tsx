import Image from "next/image";
import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import {
  ListRow,
  PageHeader,
  textButtonClass,
} from "@/components/admin/fields";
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
        <p className="mt-10 text-sm text-black/60">아직 전시가 없어요.</p>
      ) : (
        <ul className="border-b-[0.5px] border-black">
          {exhibitions.map((exhibition) => (
            <ListRow
              key={exhibition.id}
              href={`/admin/exhibitions/${exhibition.id}`}
              title={exhibition.title}
              thumb={
                <div className="relative aspect-[608/815.584] w-[60px] bg-[#d9d9d9]">
                  {exhibition.posterUrl ? (
                    <Image
                      src={exhibition.posterUrl}
                      alt=""
                      fill
                      sizes="60px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
              }
              meta={
                <>
                  {exhibition.heldOn
                    ? exhibition.heldOn.replaceAll("-", ".")
                    : exhibition.year}
                  {exhibition.place ? ` · ${exhibition.place}` : ""} · 작품{" "}
                  {exhibition.workCount}편
                  {exhibition.posterUrl ? "" : " · 포스터 없음"}
                </>
              }
              actions={
                <>
                  <Link
                    href={`/admin/exhibitions/${exhibition.id}`}
                    className={textButtonClass}
                  >
                    수정
                  </Link>
                  <form action={deleteExhibition}>
                    <input type="hidden" name="id" value={exhibition.id} />
                    <DeleteButton
                      message={`'${exhibition.title}' 전시를 삭제할까요? 소속 작품 ${exhibition.workCount}편은 지워지지 않고 '그 외 작품'으로 옮겨져요.`}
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
