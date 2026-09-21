import type { Metadata } from "next";
import MemberCard from "@/components/MemberCard";
import { getSiteSettings, listMembers } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const { nameKo } = await getSiteSettings();
  return { title: "멤버", description: `영상을 함께 만드는 ${nameKo} 영상 동아리의 멤버들.` };
}

export default async function MembersPage() {
  const members = await listMembers();
  const active = members.filter((member) => member.status === "active");
  const alumni = members.filter((member) => member.status === "alumni");

  return (
    <div className="mx-auto w-full max-w-6xl px-6 pt-20">
      <header className="border-b border-line pb-10">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
          Members
        </p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          멤버
        </h1>
        <p className="mt-4 text-muted">
          연출, 촬영, 편집, 사운드까지 — 함께 만드는 {active.length}명.
        </p>
      </header>

      {active.length === 0 ? (
        <p className="mt-16 text-muted">아직 등록된 멤버가 없어요.</p>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {active.map((member) => (
            <MemberCard key={member.id} member={member} />
          ))}
        </div>
      )}

      {alumni.length > 0 ? (
        <section aria-labelledby="alumni-heading" className="mt-20">
          <h2
            id="alumni-heading"
            className="border-b border-line pb-4 text-xl font-medium"
          >
            함께했던 멤버
          </h2>
          <ul className="mt-2">
            {alumni.map((member) => (
              <li
                key={member.id}
                className="flex flex-wrap items-baseline gap-x-6 gap-y-1 border-b border-line py-4"
              >
                <span className="font-medium">{member.name}</span>
                <span className="font-mono text-xs text-muted">
                  {member.generation}기{member.role ? ` · ${member.role}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
