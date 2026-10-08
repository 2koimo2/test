import "server-only";
import { cache } from "react";
import { defaultSettings } from "./club";
import { query } from "./db";
import {
  type Credit,
  type Exhibition,
  type Member,
  type MemberStatus,
  type SiteSettings,
  type Work,
} from "./types";

type WorkRow = {
  id: number;
  title: string;
  year: number;
  category: string;
  duration: string | null;
  summary: string;
  description: string;
  video_url: string | null;
  thumbnail_url: string | null;
  exhibition_id: number | null;
  exhibition_title: string | null;
  featured: boolean;
  credits: unknown;
};

type MemberRow = {
  id: number;
  name: string;
  generation: number | null;
  role: string;
  grade: number | null;
  sns: string;
  bio: string;
  photo_url: string | null;
  status: string;
};

type ExhibitionRow = {
  id: number;
  title: string;
  year: number;
  description: string;
  place: string;
  starts_on_text: string | null;
  ends_on_text: string | null;
  poster_url: string | null;
  work_count: number;
};

const WORK_SELECT = `
  SELECT w.*, e.title AS exhibition_title
  FROM works w
  LEFT JOIN exhibitions e ON e.id = w.exhibition_id`;

function toCredits(value: unknown): Credit[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (item && typeof item.role === "string" && typeof item.name === "string") {
      return [{ role: item.role, name: item.name }];
    }
    return [];
  });
}

function toWork(row: WorkRow): Work {
  return {
    id: row.id,
    title: row.title,
    year: row.year,
    category: row.category,
    duration: row.duration,
    summary: row.summary,
    description: row.description,
    videoUrl: row.video_url,
    thumbnailUrl: row.thumbnail_url,
    exhibitionId: row.exhibition_id,
    exhibitionTitle: row.exhibition_title,
    featured: row.featured,
    credits: toCredits(row.credits),
  };
}

function toMember(row: MemberRow): Member {
  return {
    id: row.id,
    name: row.name,
    generation: row.generation,
    role: row.role,
    grade: row.grade,
    sns: row.sns,
    bio: row.bio,
    photoUrl: row.photo_url,
    status: row.status === "alumni" ? "alumni" : "active",
  };
}

function toExhibition(row: ExhibitionRow): Exhibition {
  return {
    id: row.id,
    title: row.title,
    year: row.year,
    description: row.description,
    place: row.place,
    startsOn: row.starts_on_text,
    endsOn: row.ends_on_text,
    posterUrl: row.poster_url,
    workCount: row.work_count,
  };
}

// ---- 작품 ----

export async function listWorks() {
  const rows = await query<WorkRow>(`${WORK_SELECT} ORDER BY w.year DESC, w.id DESC`);
  return rows.map(toWork);
}

export async function listWorksInExhibition(exhibitionId: number) {
  const rows = await query<WorkRow>(
    `${WORK_SELECT} WHERE w.exhibition_id = $1 ORDER BY w.year DESC, w.id DESC`,
    [exhibitionId],
  );
  return rows.map(toWork);
}

// 크레딧에 이름이 들어간 작품 (멤버 상세용)
export async function listWorksByPerson(name: string) {
  const rows = await query<WorkRow>(
    `${WORK_SELECT} WHERE w.credits @> $1::jsonb ORDER BY w.year DESC, w.id DESC`,
    [JSON.stringify([{ name }])],
  );
  return rows.map(toWork);
}

export async function getWork(id: number) {
  const rows = await query<WorkRow>(`${WORK_SELECT} WHERE w.id = $1`, [id]);
  return rows[0] ? toWork(rows[0]) : null;
}

export async function listFeaturedWorks(limit = 5) {
  const rows = await query<WorkRow>(
    `${WORK_SELECT} WHERE w.featured ORDER BY w.year DESC, w.id DESC LIMIT $1`,
    [limit],
  );
  return rows.map(toWork);
}

// ---- 전시 ----

const EXHIBITION_SELECT = `
  SELECT e.*, e.held_on::text AS starts_on_text, e.ends_on::text AS ends_on_text, COUNT(w.id)::int AS work_count
  FROM exhibitions e
  LEFT JOIN works w ON w.exhibition_id = e.id`;

export async function listExhibitions() {
  const rows = await query<ExhibitionRow>(
    `${EXHIBITION_SELECT} GROUP BY e.id ORDER BY e.year DESC, e.id DESC`,
  );
  return rows.map(toExhibition);
}

export async function getExhibition(id: number) {
  const rows = await query<ExhibitionRow>(
    `${EXHIBITION_SELECT} WHERE e.id = $1 GROUP BY e.id`,
    [id],
  );
  return rows[0] ? toExhibition(rows[0]) : null;
}

// ---- 멤버 ----

export async function listMembers(status?: MemberStatus) {
  const rows = status
    ? await query<MemberRow>(
        "SELECT * FROM members WHERE status = $1 ORDER BY generation DESC NULLS LAST, id ASC",
        [status],
      )
    : await query<MemberRow>(
        "SELECT * FROM members ORDER BY (status = 'active') DESC, generation DESC NULLS LAST, id ASC",
      );
  return rows.map(toMember);
}

export async function getMember(id: number) {
  const rows = await query<MemberRow>("SELECT * FROM members WHERE id = $1", [id]);
  return rows[0] ? toMember(rows[0]) : null;
}

// ---- 사이트 정보 ----

type SettingsRow = {
  club_name: string;
  club_name_ko: string;
  tagline: string;
  description: string;
  founded: number;
  email: string;
  instagram: string;
};

// 한 번의 요청 안에서 여러 컴포넌트가 불러도 DB는 한 번만 조회합니다.
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const [row] = await query<SettingsRow>("SELECT * FROM site_settings WHERE id = 1");
  if (!row) return defaultSettings;
  return {
    name: row.club_name,
    nameKo: row.club_name_ko,
    tagline: row.tagline,
    description: row.description,
    founded: row.founded,
    email: row.email,
    instagram: row.instagram,
  };
});

// ---- 관리자 대시보드 ----

export async function getCounts() {
  const [row] = await query<{ works: number; exhibitions: number; members: number }>(
    `SELECT
       (SELECT COUNT(*) FROM works)::int AS works,
       (SELECT COUNT(*) FROM exhibitions)::int AS exhibitions,
       (SELECT COUNT(*) FROM members WHERE status = 'active')::int AS members`,
  );
  return row;
}
