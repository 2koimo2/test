import type { SiteSettings } from "./types";

// 어드민에서 아직 저장한 적이 없을 때 쓰는 기본값. 저장하면 DB의 값이 우선해요.
export const defaultSettings: SiteSettings = {
  name: "FRAME",
  nameKo: "프레임",
  tagline: "우리가 보는 것을,\n우리의 방식으로.",
  description:
    "프레임은 기획부터 촬영, 편집까지 직접 만드는 영상 동아리입니다. 단편영화, 뮤직비디오, 다큐멘터리를 함께 만들며 각자의 시선을 화면에 옮깁니다.",
  founded: 2018,
  email: "hello@frame.example",
  instagram: "@frame.club",
};
