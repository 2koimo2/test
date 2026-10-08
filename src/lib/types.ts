// 분류는 어드민에서 자유롭게 적을 수 있어요. 이 목록은 입력칸의 자동완성 추천입니다.
export const CATEGORIES = [
  "단편영화",
  "뮤직비디오",
  "다큐멘터리",
  "홍보영상",
  "기타",
] as const;

export type Credit = { role: string; name: string };

export type SiteSettings = {
  name: string;
  nameKo: string;
  tagline: string;
  description: string;
  founded: number;
  email: string;
  instagram: string;
};

export type Work = {
  id: number;
  title: string;
  year: number;
  category: string;
  duration: string | null;
  summary: string;
  description: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  exhibitionId: number | null;
  exhibitionTitle: string | null;
  featured: boolean;
  credits: Credit[];
};

export type Exhibition = {
  id: number;
  title: string;
  year: number;
  description: string;
  place: string;
  /** 전시 시작일 (YYYY-MM-DD) */
  startsOn: string | null;
  /** 전시 종료일 (YYYY-MM-DD) */
  endsOn: string | null;
  posterUrl: string | null;
  workCount: number;
};

export type MemberStatus = "active" | "alumni";

export type Member = {
  id: number;
  name: string;
  /** 기수. 어드민에서 입력을 뺐기 때문에 새 멤버는 null */
  generation: number | null;
  role: string;
  /** 학년 (1~6), 없으면 null */
  grade: number | null;
  /** SNS 계정 (예: @adlib_video) */
  sns: string;
  bio: string;
  photoUrl: string | null;
  status: MemberStatus;
};
