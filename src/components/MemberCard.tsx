import Image from "next/image";
import type { Member } from "@/lib/types";
import { tonesFor } from "@/lib/tones";

export default function MemberCard({ member }: { member: Member }) {
  const [from, to] = tonesFor(member.id);
  return (
    <article>
      <div
        className="relative aspect-[4/5] w-full overflow-hidden"
        style={{ backgroundImage: `linear-gradient(160deg, ${from}, ${to})` }}
      >
        {member.photoUrl ? (
          <Image
            src={member.photoUrl}
            alt={`${member.name} 프로필 사진`}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover"
          />
        ) : null}
      </div>
      <h3 className="mt-4 text-lg font-medium">{member.name}</h3>
      <p className="mt-1 font-mono text-xs uppercase tracking-wider text-muted">
        {member.generation}기{member.role ? ` · ${member.role}` : ""}
      </p>
      {member.bio ? (
        <p className="mt-3 text-sm leading-6 text-muted">{member.bio}</p>
      ) : null}
    </article>
  );
}
