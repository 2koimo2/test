import Link from "next/link";
import { PageHeader } from "@/components/admin/fields";
import { requireAdmin } from "@/lib/auth";
import { getCounts } from "@/lib/data";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const counts = await getCounts();

  const cards = [
    { href: "/admin/works", label: "작품", count: counts.works, action: "작품 등록", newHref: "/admin/works/new" },
    { href: "/admin/exhibitions", label: "전시", count: counts.exhibitions, action: "전시 만들기", newHref: "/admin/exhibitions/new" },
    { href: "/admin/members", label: "활동 중인 멤버", count: counts.members, action: "멤버 추가", newHref: "/admin/members/new" },
  ];

  return (
    <div>
      <PageHeader title="대시보드" description="전시가 끝나면 작품을, 멤버가 바뀌면 멤버를 여기서 수정하세요. 저장하면 사이트에 바로 반영돼요." />

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        {cards.map((card) => (
          <section key={card.href} className="border border-line p-6">
            <p className="text-sm text-muted">{card.label}</p>
            <p className="mt-2 text-4xl font-bold tracking-tight">{card.count}</p>
            <div className="mt-6 flex items-center justify-between text-sm">
              <Link href={card.href} className="transition-opacity hover:opacity-60">관리 →</Link>
              <Link href={card.newHref} className="border-b border-accent pb-0.5 transition-opacity hover:opacity-60">
                {card.action}
              </Link>
            </div>
          </section>
        ))}
      </div>

      <section className="mt-12">
        <h2 className="text-lg font-medium">전시 후에는 이렇게 해요</h2>
        <ol className="mt-4 space-y-3 text-sm leading-6 text-muted">
          <li><span className="mr-3 font-mono text-accent-ink">01</span>전시 메뉴에서 이번 전시를 만들어요.</li>
          <li><span className="mr-3 font-mono text-accent-ink">02</span>작품 메뉴에서 참여 작품을 등록하고, &lsquo;참여한 전시&rsquo;에서 방금 만든 전시를 골라요.</li>
          <li><span className="mr-3 font-mono text-accent-ink">03</span>YouTube/Vimeo 링크를 붙여 넣고, 홈에 보여줄 작품은 &lsquo;대표 영상&rsquo;을 체크해요.</li>
        </ol>
      </section>
    </div>
  );
}
