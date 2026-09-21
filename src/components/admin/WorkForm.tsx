"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveWork } from "@/app/admin/actions";
import { creditsToText } from "@/lib/form";
import { CATEGORIES, type Exhibition, type Work } from "@/lib/types";
import { Field, FormError, inputClass, secondaryButtonClass } from "./fields";
import ImageField from "./ImageField";
import SubmitButton from "./SubmitButton";

function initialValues(work?: Work): Record<string, string> {
  return {
    title: work?.title ?? "",
    year: String(work?.year ?? new Date().getFullYear()),
    category: work?.category ?? CATEGORIES[0],
    duration: work?.duration ?? "",
    summary: work?.summary ?? "",
    description: work?.description ?? "",
    videoUrl: work?.videoUrl ?? "",
    thumbnailUrl: work?.thumbnailUrl ?? "",
    exhibitionId: work?.exhibitionId ? String(work.exhibitionId) : "",
    credits: work ? creditsToText(work.credits) : "",
    featured: work?.featured ? "on" : "",
  };
}

export default function WorkForm({
  work,
  exhibitions,
}: {
  work?: Work;
  exhibitions: Exhibition[];
}) {
  const [state, action] = useActionState(saveWork, undefined);
  // 저장에 실패하면 입력했던 값을 그대로 다시 채웁니다.
  const v = state?.values ?? initialValues(work);

  return (
    <form action={action} className="max-w-2xl space-y-6">
      {work ? <input type="hidden" name="id" value={work.id} /> : null}
      <FormError message={state?.error} />

      <Field label="제목" htmlFor="title">
        <input id="title" name="title" required maxLength={80} defaultValue={v.title} className={inputClass} />
      </Field>

      <div className="grid gap-6 sm:grid-cols-3">
        <Field label="연도" htmlFor="year">
          <input id="year" name="year" type="number" required min={1990} max={2100} defaultValue={v.year} className={inputClass} />
        </Field>
        <Field label="분류" htmlFor="category">
          <select id="category" name="category" defaultValue={v.category} className={inputClass}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </Field>
        <Field label="러닝타임" htmlFor="duration" hint="예: 14:20 (선택)">
          <input id="duration" name="duration" defaultValue={v.duration} placeholder="14:20" className={inputClass} />
        </Field>
      </div>

      <Field
        label="참여한 전시"
        htmlFor="exhibitionId"
        hint="전시를 고르면 작품 페이지에서 그 전시 아래에 묶여 보여요. 전시는 '전시' 메뉴에서 먼저 만들어 주세요."
      >
        <select id="exhibitionId" name="exhibitionId" defaultValue={v.exhibitionId} className={inputClass}>
          <option value="">선택 안 함 (그 외 작품)</option>
          {exhibitions.map((exhibition) => (
            <option key={exhibition.id} value={exhibition.id}>
              {exhibition.year} · {exhibition.title}
            </option>
          ))}
        </select>
      </Field>

      <Field
        label="영상 링크"
        htmlFor="videoUrl"
        hint="YouTube 또는 Vimeo 주소를 붙여 넣어 주세요. 작품 페이지에서 바로 재생돼요."
      >
        <input id="videoUrl" name="videoUrl" type="url" defaultValue={v.videoUrl} placeholder="https://www.youtube.com/watch?v=…" className={inputClass} />
      </Field>

      <Field
        label="썸네일 이미지"
        hint="비워 두면 YouTube 영상은 자동 썸네일이, 그 외에는 기본 배경이 쓰여요."
      >
        <ImageField name="thumbnailUrl" defaultValue={v.thumbnailUrl} />
      </Field>

      <Field label="한 줄 소개" htmlFor="summary" hint="홈과 목록에 보이는 짧은 소개 (160자 이내)">
        <input id="summary" name="summary" maxLength={160} defaultValue={v.summary} className={inputClass} />
      </Field>

      <Field label="상세 설명" htmlFor="description">
        <textarea id="description" name="description" rows={5} maxLength={2000} defaultValue={v.description} className={inputClass} />
      </Field>

      <Field
        label="크레딧"
        htmlFor="credits"
        hint={'한 줄에 하나씩 "역할: 이름" 형식으로 적어 주세요. 이름을 글자로 저장하기 때문에 멤버가 바뀌어도 기록이 남아요.'}
      >
        <textarea id="credits" name="credits" rows={5} defaultValue={v.credits} placeholder={"연출: 김서연\n촬영: 이도윤"} className={inputClass} />
      </Field>

      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="featured" defaultChecked={v.featured === "on"} className="mt-0.5 size-4 accent-[var(--accent)]" />
        <span>
          <span className="font-medium">홈에 대표 영상으로 보이기</span>
          <span className="mt-0.5 block text-xs text-muted">최근 연도 순으로 최대 5편까지 홈에 보여요.</span>
        </span>
      </label>

      <div className="flex items-center gap-3 border-t border-line pt-6">
        <SubmitButton>{work ? "저장" : "작품 등록"}</SubmitButton>
        <Link href="/admin/works" className={secondaryButtonClass}>취소</Link>
      </div>
    </form>
  );
}
