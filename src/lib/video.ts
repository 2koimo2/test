export type ParsedVideo = {
  provider: "youtube" | "vimeo";
  embedUrl: string;
  thumbnailUrl: string | null;
};

const YOUTUBE_ID = /^[\w-]{11}$/;

// YouTube / Vimeo 링크만 허용하고, 임베드용 주소로 바꿔 줍니다.
// (임의의 URL을 iframe에 넣지 않기 위해 허용 목록 방식으로 검사합니다.)
export function parseVideoUrl(input: string | null | undefined): ParsedVideo | null {
  if (!input) return null;
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.replace(/^(www|m)\./, "");

  if (host === "youtu.be" || host === "youtube.com" || host === "youtube-nocookie.com") {
    let id: string | null | undefined;
    if (host === "youtu.be") {
      id = url.pathname.split("/")[1];
    } else if (url.pathname === "/watch") {
      id = url.searchParams.get("v");
    } else {
      id = url.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})/)?.[1];
    }
    if (!id || !YOUTUBE_ID.test(id)) return null;
    return {
      provider: "youtube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const match = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/([\da-f]+))?/);
    if (!match) return null;
    const hash = match[2] ?? url.searchParams.get("h");
    return {
      provider: "vimeo",
      embedUrl: `https://player.vimeo.com/video/${match[1]}${hash ? `?h=${hash}` : ""}`,
      thumbnailUrl: null,
    };
  }

  return null;
}

// 업로드한 썸네일이 있으면 그것을, 없으면 유튜브 자동 썸네일을 씁니다.
export function workThumbnail(work: {
  thumbnailUrl: string | null;
  videoUrl: string | null;
}) {
  return work.thumbnailUrl ?? parseVideoUrl(work.videoUrl)?.thumbnailUrl ?? null;
}

// 업로드된 이미지는 우리 Blob 스토어 주소만 허용합니다.
export function isBlobUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}
