import Link from "next/link";
import {
  PageHeader,
  dividerClass,
  textButtonClass,
} from "@/components/admin/fields";
import { requireAdmin } from "@/lib/auth";
import { getCounts } from "@/lib/data";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const counts = await getCounts();

  const cards = [
    {
      href: "/admin/works",
      label: "project",
      name: "작품",
      count: counts.works,
      action: "작품 등록",
      newHref: "/admin/works/new",
    },
    {
      href: "/admin/exhibitions",
      label: "exhibit",
      name: "전시",
      count: counts.exhibitions,
      action: "전시 만들기",
      newHref: "/admin/exhibitions/new",
    },
    {
      href: "/admin/members",
      label: "members",
      name: "활동 중인 멤버",
      count: counts.members,
      action: "멤버 추가",
      newHref: "/admin/members/new",
    },
  ];

  const steps = [
    "exhibit에서 이번 전시를 만들고 포스터 · 날짜 · 장소를 넣어요.",
    "project에서 참여 작품을 등록하고, ‘참여한 전시’에서 방금 만든 전시를 골라요.",
    "YouTube/Vimeo 링크를 붙여 넣으면 VHS 라벨에 썸네일이 들어가고, 테이프를 눌러 재생할 수 있어요.",
  ];

  return (
    <div>
      <PageHeader
        title="대시보드"
        description="전시가 끝나면 작품을, 멤버가 바뀌면 멤버를 여기서 수정하세요. 저장하면 사이트에 바로 반영돼요."
      />

      <div className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-6">
        {cards.map((card) => (
          <section key={card.href} className={`pt-2 ${dividerClass}`}>
            <div className="flex items-baseline justify-between">
              <h2 className="font-label text-[12px] tracking-[-0.04em]">
                {card.label}
              </h2>
              <span className="font-display text-[19px] tracking-[-0.04em]">
                {card.name}
              </span>
            </div>
            <p className="mt-4 font-display text-[96px] leading-none tracking-[-0.04em]">
              {card.count}
            </p>
            <div
              className={`mt-6 flex items-center justify-between pt-3 ${dividerClass}`}
            >
              <Link href={card.href} className={textButtonClass}>
                관리 →
              </Link>
              <Link
                href={card.newHref}
                className="font-gill text-[15px] tracking-[-0.03em] underline decoration-accent decoration-1 underline-offset-4 transition-opacity hover:opacity-60"
              >
                {card.action}
              </Link>
            </div>
          </section>
        ))}
      </div>

      <section className="mt-20">
        <h2 className="font-gill text-[40px] leading-tight tracking-[-0.04em]">
          after the show
        </h2>
        <ol className="mt-6 border-b-[0.5px] border-black">
          {steps.map((step, i) => (
            <li key={step} className={`flex gap-6 py-3 ${dividerClass}`}>
              <span className="w-6 shrink-0 font-label text-[12px] leading-[27px] text-accent-ink">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-body text-[16px] font-light leading-[27px] tracking-[-0.02em]">
                {step}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
