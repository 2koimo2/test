export const CATEGORIES = [
  "단편영화",
  "뮤직비디오",
  "다큐멘터리",
  "홍보영상",
  "기타",
] as const;

export type Category = (typeof CATEGORIES)[number];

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
  category: Category;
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
  workCount: number;
};

export type MemberStatus = "active" | "alumni";

export type Member = {
  id: number;
  name: string;
  generation: number;
  role: string;
  bio: string;
  photoUrl: string | null;
  status: MemberStatus;
};
