import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { InfoRow } from "@/components/home/WorkInfo";
import { getSiteSettings, listMembers } from "@/lib/data";
import type { Member } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const { nameKo } = await getSiteSettings();
  return {
    title: "멤버",
    description: `영상을 함께 만드는 ${nameKo} 영상 동아리의 멤버들.`,
  };
}

// 회장 → 부회장 → 나머지 순서로 보여줍니다. (같은 순위 안에서는 기존 순서 유지)
function rankOf(member: Member) {
  const roles = member.role.split(/[·,/]/).map((r) => r.trim());
  if (roles.includes("회장")) return 0;
  if (roles.includes("부회장")) return 1;
  return 2;
}

// 멤버 (Figma 애드립 / Slide 16:9 - 6): 사진 + 이름 + position · grade, 5열 격자.
export default async function MembersPage() {
  const members = (await listMembers("active")).sort(
    (a, b) => rankOf(a) - rankOf(b),
  );

  return (
    <div className="mx-auto w-full max-w-[1604px] px-6 pb-[165px] pt-[168px] text-black">
      <h1 className="sr-only">멤버</h1>
      {members.length === 0 ? (
        <p className="font-display text-[19px] tracking-[-0.04em]">
          아직 등록된 멤버가 없어요.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-6 gap-y-[86px] sm:grid-cols-3 lg:grid-cols-5">
          {members.map((member) => (
            <li key={member.id}>
              <MemberCard member={member} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// 멤버 카드 (Figma 24:517 + 24:537 ~ 24:543)
function MemberCard({ member }: { member: Member }) {
  return (
    <Link href={`/members/${member.id}`} className="group block">
      <div className="relative aspect-[292/358.221] w-full overflow-hidden bg-[#d9d9d9]">
        {member.photoUrl ? (
          <Image
            src={member.photoUrl}
            alt={`${member.name} 프로필 사진`}
            fill
            sizes="(min-width: 1024px) 292px, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        ) : null}
      </div>
      <h2 className="mt-[18.6px] truncate font-display text-[24px] leading-[29px] tracking-[-0.04em]">
        {member.name}
      </h2>
      <dl className="mt-[5px]">
        <InfoRow label="position">{member.role || "—"}</InfoRow>
        <InfoRow label="grade">
          {member.grade ? `${member.grade}학년` : "—"}
        </InfoRow>
      </dl>
    </Link>
  );
}
