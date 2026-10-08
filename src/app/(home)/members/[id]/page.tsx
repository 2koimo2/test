import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import ProjectGrid from "@/components/home/ProjectGrid";
import { InfoRow } from "@/components/home/WorkInfo";
import { getMember, listMembers, listWorksByPerson } from "@/lib/data";

export async function generateStaticParams() {
  const members = await listMembers();
  return members.map((member) => ({ id: String(member.id) }));
}

function parseId(value: string) {
  return /^\d+$/.test(value) ? Number(value) : null;
}

export async function generateMetadata(
  props: PageProps<"/members/[id]">,
): Promise<Metadata> {
  const id = parseId((await props.params).id);
  const member = id === null ? null : await getMember(id);
  if (!member) return {};
  return { title: member.name, description: member.bio || undefined };
}

// "@계정" 형식이면 인스타그램 주소로 연결합니다.
function instagramUrl(sns: string) {
  const handle = sns.match(/^@([\w.]{1,30})$/)?.[1];
  return handle ? `https://www.instagram.com/${handle}/` : null;
}

// 멤버 상세 (Figma 애드립 / Slide 16:9 - 7): 이름, 사진, 정보 표, 참여한 작품.
export default async function MemberPage(props: PageProps<"/members/[id]">) {
  const id = parseId((await props.params).id);
  const member = id === null ? null : await getMember(id);
  if (!member) notFound();

  const works = await listWorksByPerson(member.name);
  const snsUrl = instagramUrl(member.sns);

  return (
    <article className="flex flex-col items-center pb-[165px] pt-[114px] text-black">
      <div className="flex w-[min(608px,calc(100vw-48px))] flex-col items-center">
        <h1 className="w-full truncate text-center font-display text-[clamp(44px,5vw,96px)] leading-[1.2] tracking-[-0.04em]">
          {member.name}
        </h1>

        {/* 사진 (Figma 25:1113) */}
        <div className="relative mt-[48px] aspect-[608/815.584] w-full bg-[#d9d9d9]">
          {member.photoUrl ? (
            <Image
              src={member.photoUrl}
              alt={`${member.name} 프로필 사진`}
              fill
              sizes="(min-width: 656px) 608px, 100vw"
              priority
              className="object-cover"
            />
          ) : null}
        </div>

        <dl className="mt-[27px] w-full">
          <InfoRow label="position">{member.role || "—"}</InfoRow>
          <InfoRow label="grade" className="pb-[2px]">
            {member.grade ? `${member.grade}학년` : "—"}
          </InfoRow>
          <InfoRow label="SNS">
            {/* SNS 값만 Pretendard ExtraLight 16px (Figma 25:1095) */}
            <span className="font-body text-[16px] font-extralight leading-[27px] tracking-[-0.04em]">
              {member.sns ? (
                snsUrl ? (
                  <a
                    href={snsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-opacity hover:opacity-60"
                  >
                    {member.sns}
                  </a>
                ) : (
                  member.sns
                )
              ) : (
                "—"
              )}
            </span>
          </InfoRow>
        </dl>
      </div>

      {works.length > 0 ? (
        <ProjectGrid works={works} className="mt-[197px]" />
      ) : null}
    </article>
  );
}
