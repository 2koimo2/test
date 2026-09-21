import Image from "next/image";
import { tonesFor } from "@/lib/tones";

type Props = {
  seed: number;
  imageUrl?: string | null;
  alt?: string;
  label?: string | null;
  large?: boolean;
  playable?: boolean;
  sizes?: string;
  priority?: boolean;
};

// 작품 썸네일. 이미지가 없으면 모노톤 그라데이션 자리표시가 나옵니다.
export default function Thumb({
  seed,
  imageUrl,
  alt = "",
  label,
  large,
  playable,
  sizes = "(min-width: 768px) 50vw, 100vw",
  priority,
}: Props) {
  const [from, to] = tonesFor(seed);
  return (
    <div
      className="relative flex aspect-video w-full items-center justify-center overflow-hidden"
      style={{ backgroundImage: `linear-gradient(135deg, ${from}, ${to})` }}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : null}
      {playable ? (
        <span
          className={`relative flex items-center justify-center rounded-full border border-black/30 bg-white/50 backdrop-blur-sm ${
            large ? "size-20" : "size-12"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={`fill-black/70 ${large ? "size-7" : "size-4"}`}
          >
            <path d="M8 5.5v13a.5.5 0 0 0 .77.42l10-6.5a.5.5 0 0 0 0-.84l-10-6.5A.5.5 0 0 0 8 5.5Z" />
          </svg>
        </span>
      ) : null}
      {label ? (
        <span className="absolute bottom-3 right-3 bg-black/70 px-2 py-0.5 font-mono text-xs text-white">
          {label}
        </span>
      ) : null}
    </div>
  );
}
