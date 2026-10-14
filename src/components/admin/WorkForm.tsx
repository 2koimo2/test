"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveWork } from "@/app/admin/actions";
import { CATEGORIES, type Exhibition, type Work } from "@/lib/types";
import {
  Field,
  FormError,
  inputClass,
  textareaClass,
  secondaryButtonClass,
} from "./fields";
import ImageField from "./ImageField";
import SubmitButton from "./SubmitButton";
import VideoField from "./VideoField";

// 제작자 칸은 '연출' 크레딧의 이름들이에요. 다른 역할의 크레딧은 저장할 때 그대로 남아요.
function creatorsOf(work: Work) {
  return [
    ...new Set(
      work.credits.filter((c) => c.role.includes("연출")).map((c) => c.name),
    ),
  ];
}

function initialValues(work?: Work): Record<string, string> {
  return {
    title: work?.title ?? "",
    year: String(work?.year ?? new Date().getFullYear()),
    category: work?.category ?? "",
    creators: work ? creatorsOf(work).join(", ") : "",
    description: work?.description ?? "",
    videoUrl: work?.videoUrl ?? "",
    thumbnailUrl: work?.thumbnailUrl ?? "",
    exhibitionId: work?.exhibitionId ? String(work.exhibitionId) : "",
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
        <input
          id="title"
          name="title"
          required
          maxLength={80}
          defaultValue={v.title}
          className={inputClass}
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="연도" htmlFor="year">
          <input
            id="year"
            name="year"
            type="number"
            required
            min={1990}
            max={2100}
            defaultValue={v.year}
            className={inputClass}
          />
        </Field>
        <Field
          label="분류"
          htmlFor="category"
          hint="자유롭게 적어 주세요. 칸을 누르면 자주 쓰는 분류가 추천돼요."
        >
          <input
            id="category"
            name="category"
            required
            maxLength={30}
            list="category-suggestions"
            defaultValue={v.category}
            placeholder="단편영화"
            className={inputClass}
          />
          <datalist id="category-suggestions">
            {CATEGORIES.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </Field>
      </div>

      <Field
        label="제작자"
        htmlFor="creators"
        hint="여러 명이면 쉼표로 나눠 적어 주세요. 사이트의 'directed by'에 보이고, 멤버 이름과 같으면 그 멤버 페이지에도 작품이 묶여 보여요."
      >
        <input
          id="creators"
          name="creators"
          maxLength={200}
          defaultValue={v.creators}
          placeholder="김서연, 최하준"
          className={inputClass}
        />
      </Field>

      <Field
        label="참여한 전시"
        htmlFor="exhibitionId"
        hint="전시를 고르면 작품 페이지에서 그 전시 아래에 묶여 보여요. 전시는 '전시' 메뉴에서 먼저 만들어 주세요."
      >
        <select
          id="exhibitionId"
          name="exhibitionId"
          defaultValue={v.exhibitionId}
          className={inputClass}
        >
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
        hint="YouTube 영상 주소를 붙여 넣어 주세요. 작품 페이지에서 VHS 테이프를 누르면 이 영상이 재생돼요. (Vimeo 주소도 돼요)"
      >
        <VideoField name="videoUrl" defaultValue={v.videoUrl} />
      </Field>

      <Field
        label="썸네일 이미지"
        hint="비워 두면 YouTube 영상은 자동 썸네일이, 그 외에는 기본 배경이 쓰여요."
      >
        <ImageField name="thumbnailUrl" defaultValue={v.thumbnailUrl} />
      </Field>

      <Field label="상세 설명" htmlFor="description">
        <textarea
          id="description"
          name="description"
          rows={5}
          maxLength={2000}
          defaultValue={v.description}
          className={textareaClass}
        />
      </Field>

      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          name="featured"
          defaultChecked={v.featured === "on"}
          className="mt-0.5 size-4 accent-[var(--accent)]"
        />
        <span>
          <span className="font-medium">홈에 대표 영상으로 보이기</span>
          <span className="mt-0.5 block text-xs text-black/55">
            최근 연도 순으로 최대 5편까지 홈에 보여요.
          </span>
        </span>
      </label>

      <div className="flex items-center gap-3 border-t-[0.5px] border-black pt-6">
        <SubmitButton>{work ? "저장" : "작품 등록"}</SubmitButton>
        <Link href="/admin/works" className={secondaryButtonClass}>
          취소
        </Link>
      </div>
    </form>
  );
}
