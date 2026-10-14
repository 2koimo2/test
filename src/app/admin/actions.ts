"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { parseInteger, snapshot, text, type FormState } from "@/lib/form";
import { checkAdminPassword, setAdminPassword } from "@/lib/password";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
} from "@/lib/session";
import { isBlobUrl, parseVideoUrl } from "@/lib/video";

// 저장/삭제 뒤에는 공개 페이지 캐시를 새로 고쳐서 바로 사이트에 반영합니다.
function refreshSite() {
  revalidatePath("/", "layout");
}

function fail(formData: FormData, keys: string[], error: string): FormState {
  return { error, values: snapshot(formData, keys) };
}

function toId(value: string) {
  return parseInteger(value, 1, 2_147_483_647);
}

function parseId(formData: FormData) {
  return toId(text(formData, "id"));
}

// ---------------- 사이트 정보 ----------------

const SETTINGS_KEYS = [
  "name",
  "nameKo",
  "tagline",
  "description",
  "founded",
  "email",
  "instagram",
];

export async function saveSettings(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const err = (message: string) => fail(formData, SETTINGS_KEYS, message);

  const name = text(formData, "name");
  if (!name || name.length > 20)
    return err("동아리 영문 이름(로고 글자)을 20자 이내로 적어 주세요.");
  const nameKo = text(formData, "nameKo");
  if (!nameKo || nameKo.length > 20)
    return err("동아리 이름을 20자 이내로 적어 주세요.");

  // 브라우저는 줄바꿈을 CRLF로 보내므로 LF로 통일합니다.
  const tagline = text(formData, "tagline").replace(/\r\n/g, "\n");
  if (!tagline || tagline.length > 60 || tagline.split("\n").length > 3) {
    return err("슬로건은 60자, 3줄 이내로 적어 주세요.");
  }
  const description = text(formData, "description");
  if (description.length > 300)
    return err("소개 문구는 300자 이내로 적어 주세요.");

  const founded = parseInteger(text(formData, "founded"), 1900, 2100);
  if (founded === null)
    return err("창립 연도를 1900~2100 사이 숫자로 적어 주세요.");

  const email = text(formData, "email");
  if (
    email &&
    (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  ) {
    return err("이메일 형식이 올바르지 않아요.");
  }
  const instagram = text(formData, "instagram");
  if (instagram && !/^@?[A-Za-z0-9._]{1,30}$/.test(instagram)) {
    return err(
      "인스타그램 아이디는 @frame.club 처럼 영문·숫자·점·밑줄로 적어 주세요.",
    );
  }

  await query(
    `INSERT INTO site_settings (id, club_name, club_name_ko, tagline, description, founded, email, instagram)
     VALUES (1, $1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (id) DO UPDATE SET
       club_name = EXCLUDED.club_name, club_name_ko = EXCLUDED.club_name_ko,
       tagline = EXCLUDED.tagline, description = EXCLUDED.description,
       founded = EXCLUDED.founded, email = EXCLUDED.email, instagram = EXCLUDED.instagram`,
    [name, nameKo, tagline, description, founded, email, instagram],
  );

  refreshSite();
  return {
    message: "저장했어요. 사이트에 바로 반영돼요.",
    values: snapshot(formData, SETTINGS_KEYS),
  };
}

// ---------------- 관리자 비밀번호 ----------------

// 비밀번호는 입력값을 다시 채우지 않습니다.
export async function changePassword(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  // 비밀번호는 앞뒤 공백도 그대로 씁니다.
  const raw = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };
  const current = raw("currentPassword");
  const next = raw("newPassword");
  const confirm = raw("confirmPassword");

  if (!(await checkAdminPassword(current))) {
    return { error: "지금 비밀번호가 맞지 않아요." };
  }
  if (!/^[A-Za-z0-9]{8,72}$/.test(next)) {
    return { error: "새 비밀번호는 영문과 숫자로 8~72자 정해 주세요." };
  }
  if (next !== confirm) {
    return { error: "새 비밀번호 두 칸이 서로 달라요." };
  }
  if (next === current) {
    return { error: "지금과 다른 비밀번호를 정해 주세요." };
  }

  await setAdminPassword(next);
  // 다른 곳에서 로그인한 세션은 끊기고, 지금 이 브라우저만 새 세션으로 이어 갑니다.
  const store = await cookies();
  store.set(SESSION_COOKIE, await createSessionToken(process.env.SESSION_SECRET!), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return {
    message: "비밀번호를 바꿨어요. 다른 곳에서 로그인한 관리자는 다시 로그인해야 해요.",
  };
}

// ---------------- 작품 ----------------

const WORK_KEYS = [
  "id",
  "title",
  "year",
  "category",
  "creators",
  "description",
  "videoUrl",
  "thumbnailUrl",
  "exhibitionId",
  "featured",
];

export async function saveWork(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const err = (message: string) => fail(formData, WORK_KEYS, message);

  const id = text(formData, "id") ? parseId(formData) : null;
  if (text(formData, "id") && id === null) return err("잘못된 요청이에요.");

  const title = text(formData, "title");
  if (!title || title.length > 80)
    return err("제목을 80자 이내로 적어 주세요.");

  const year = parseInteger(text(formData, "year"), 1990, 2100);
  if (year === null) return err("연도를 1990~2100 사이 숫자로 적어 주세요.");

  const category = text(formData, "category");
  if (!category || category.length > 30)
    return err("분류를 30자 이내로 적어 주세요.");

  // 쉼표(또는 줄바꿈)로 나눈 이름들. 같은 이름은 한 번만 넣어요.
  const creators = [
    ...new Set(
      text(formData, "creators")
        .split(/[,，\n]/)
        .map((name) => name.trim())
        .filter(Boolean),
    ),
  ];
  if (creators.length > 10) return err("제작자는 10명까지 적을 수 있어요.");
  if (creators.some((name) => name.length > 30))
    return err("제작자 이름은 한 명당 30자 이내로 적어 주세요.");
  const creatorCredits = JSON.stringify(
    creators.map((name) => ({ role: "연출", name })),
  );

  const description = text(formData, "description");
  if (description.length > 2000)
    return err("상세 설명은 2000자 이내로 적어 주세요.");

  const videoUrl = text(formData, "videoUrl");
  if (videoUrl && !parseVideoUrl(videoUrl)) {
    return err("영상 링크는 YouTube 또는 Vimeo 주소만 넣을 수 있어요.");
  }

  const thumbnailUrl = text(formData, "thumbnailUrl");
  if (thumbnailUrl && !isBlobUrl(thumbnailUrl))
    return err("잘못된 이미지 주소예요. 다시 업로드해 주세요.");

  let exhibitionId: number | null = null;
  if (text(formData, "exhibitionId")) {
    exhibitionId = toId(text(formData, "exhibitionId"));
    if (exhibitionId === null) return err("전시를 다시 선택해 주세요.");
    const found = await query("SELECT 1 FROM exhibitions WHERE id = $1", [
      exhibitionId,
    ]);
    if (found.length === 0) return err("선택한 전시를 찾을 수 없어요.");
  }

  const featured = formData.get("featured") === "on";
  const params = [
    title,
    year,
    category,
    description,
    videoUrl || null,
    thumbnailUrl || null,
    exhibitionId,
    featured,
    creatorCredits,
  ];

  if (id === null) {
    await query(
      `INSERT INTO works (title, year, category, description,
                          video_url, thumbnail_url, exhibition_id, featured, credits)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb)`,
      params,
    );
  } else {
    const updated = await query(
      // 어드민에서 뺀 한 줄 소개·러닝타임은 건드리지 않아 기존 값이 남아요.
      // 크레딧은 '연출'만 제작자 칸으로 바꾸고, 다른 역할(촬영·편집 등)은 그대로 둡니다.
      `UPDATE works SET title = $1, year = $2, category = $3, description = $4,
                        video_url = $5, thumbnail_url = $6, exhibition_id = $7, featured = $8,
                        credits = $9::jsonb || COALESCE(
                          (SELECT jsonb_agg(c) FROM jsonb_array_elements(credits) c
                           WHERE c->>'role' NOT LIKE '%연출%'),
                          '[]'::jsonb)
       WHERE id = $10 RETURNING id`,
      [...params, id],
    );
    if (updated.length === 0)
      return err("작품을 찾을 수 없어요. 이미 삭제됐을 수 있어요.");
  }

  refreshSite();
  redirect("/admin/works");
}

export async function deleteWork(formData: FormData) {
  await requireAdmin();
  const id = parseId(formData);
  if (id !== null) await query("DELETE FROM works WHERE id = $1", [id]);
  refreshSite();
  redirect("/admin/works");
}

// ---------------- 전시 ----------------

const EXHIBITION_KEYS = [
  "id",
  "title",
  "year",
  "startsOn",
  "endsOn",
  "place",
  "posterUrl",
  "description",
];

export async function saveExhibition(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const err = (message: string) => fail(formData, EXHIBITION_KEYS, message);

  const id = text(formData, "id") ? parseId(formData) : null;
  if (text(formData, "id") && id === null) return err("잘못된 요청이에요.");

  const title = text(formData, "title");
  if (!title || title.length > 80)
    return err("전시 이름을 80자 이내로 적어 주세요.");
  const year = parseInteger(text(formData, "year"), 1990, 2100);
  if (year === null) return err("연도를 1990~2100 사이 숫자로 적어 주세요.");
  const description = text(formData, "description");
  if (description.length > 1000)
    return err("소개는 1000자 이내로 적어 주세요.");
  const place = text(formData, "place");
  if (place.length > 80) return err("장소는 80자 이내로 적어 주세요.");
  const isDate = (value: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
  const startsOn = text(formData, "startsOn");
  const endsOn = text(formData, "endsOn");
  if (startsOn && !isDate(startsOn)) return err("시작일을 다시 선택해 주세요.");
  if (endsOn && !isDate(endsOn)) return err("종료일을 다시 선택해 주세요.");
  if (endsOn && !startsOn)
    return err("종료일을 넣으려면 시작일도 선택해 주세요.");
  // YYYY-MM-DD 문자열은 사전순 비교가 곧 날짜 비교입니다.
  if (startsOn && endsOn && endsOn < startsOn) {
    return err("종료일이 시작일보다 빨라요. 기간을 다시 확인해 주세요.");
  }
  const posterUrl = text(formData, "posterUrl");
  if (posterUrl && !isBlobUrl(posterUrl))
    return err("잘못된 이미지 주소예요. 다시 업로드해 주세요.");

  const params = [
    title,
    year,
    description,
    place,
    startsOn || null,
    posterUrl || null,
    endsOn || null,
  ];
  if (id === null) {
    await query(
      `INSERT INTO exhibitions (title, year, description, place, held_on, poster_url, ends_on)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      params,
    );
  } else {
    const updated = await query(
      `UPDATE exhibitions SET title = $1, year = $2, description = $3, place = $4,
                              held_on = $5, poster_url = $6, ends_on = $7
       WHERE id = $8 RETURNING id`,
      [...params, id],
    );
    if (updated.length === 0)
      return err("전시를 찾을 수 없어요. 이미 삭제됐을 수 있어요.");
  }

  refreshSite();
  redirect("/admin/exhibitions");
}

// 전시를 지워도 소속 작품은 남고, "그 외 작품"으로 옮겨져요 (FK: ON DELETE SET NULL).
export async function deleteExhibition(formData: FormData) {
  await requireAdmin();
  const id = parseId(formData);
  if (id !== null) await query("DELETE FROM exhibitions WHERE id = $1", [id]);
  refreshSite();
  redirect("/admin/exhibitions");
}

// ---------------- 멤버 ----------------

const MEMBER_KEYS = [
  "id",
  "name",
  "grade",
  "role",
  "status",
  "sns",
  "photoUrl",
  "bio",
];

export async function saveMember(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const err = (message: string) => fail(formData, MEMBER_KEYS, message);

  const id = text(formData, "id") ? parseId(formData) : null;
  if (text(formData, "id") && id === null) return err("잘못된 요청이에요.");

  const name = text(formData, "name");
  if (!name || name.length > 30) return err("이름을 30자 이내로 적어 주세요.");
  const role = text(formData, "role");
  if (role.length > 40) return err("역할은 40자 이내로 적어 주세요.");
  const status = text(formData, "status");
  if (status !== "active" && status !== "alumni")
    return err("활동 상태를 선택해 주세요.");
  const bio = text(formData, "bio");
  if (bio.length > 300) return err("소개는 300자 이내로 적어 주세요.");
  const photoUrl = text(formData, "photoUrl");
  if (photoUrl && !isBlobUrl(photoUrl))
    return err("잘못된 이미지 주소예요. 다시 업로드해 주세요.");
  let grade: number | null = null;
  if (text(formData, "grade")) {
    grade = parseInteger(text(formData, "grade"), 1, 6);
    if (grade === null) return err("학년을 1~6 사이 숫자로 적어 주세요.");
  }

  const sns = text(formData, "sns");
  if (sns.length > 60) return err("SNS는 60자 이내로 적어 주세요.");

  // 기수는 어드민에서 뺐어요. 수정할 때는 기존 기수를 그대로 둡니다.
  const params = [name, role, bio, photoUrl || null, status, grade, sns];
  if (id === null) {
    await query(
      `INSERT INTO members (name, role, bio, photo_url, status, grade, sns)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      params,
    );
  } else {
    const updated = await query(
      `UPDATE members SET name = $1, role = $2, bio = $3,
                          photo_url = $4, status = $5, grade = $6, sns = $7
       WHERE id = $8 RETURNING id`,
      [...params, id],
    );
    if (updated.length === 0)
      return err("멤버를 찾을 수 없어요. 이미 삭제됐을 수 있어요.");
  }

  refreshSite();
  redirect("/admin/members");
}

export async function deleteMember(formData: FormData) {
  await requireAdmin();
  const id = parseId(formData);
  if (id !== null) await query("DELETE FROM members WHERE id = $1", [id]);
  refreshSite();
  redirect("/admin/members");
}
