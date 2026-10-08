"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveExhibition } from "@/app/admin/actions";
import type { Exhibition } from "@/lib/types";
import ImageField from "./ImageField";
import {
  Field,
  FormError,
  inputClass,
  textareaClass,
  secondaryButtonClass,
} from "./fields";
import SubmitButton from "./SubmitButton";

export default function ExhibitionForm({
  exhibition,
}: {
  exhibition?: Exhibition;
}) {
  const [state, action] = useActionState(saveExhibition, undefined);
  const v = state?.values ?? {
    title: exhibition?.title ?? "",
    year: String(exhibition?.year ?? new Date().getFullYear()),
    description: exhibition?.description ?? "",
    startsOn: exhibition?.startsOn ?? "",
    endsOn: exhibition?.endsOn ?? "",
    place: exhibition?.place ?? "",
    posterUrl: exhibition?.posterUrl ?? "",
  };

  return (
    <form action={action} className="max-w-2xl space-y-6">
      {exhibition ? (
        <input type="hidden" name="id" value={exhibition.id} />
      ) : null}
      <FormError message={state?.error} />

      <Field label="전시 이름" htmlFor="title">
        <input
          id="title"
          name="title"
          required
          maxLength={80}
          defaultValue={v.title}
          placeholder="2025 정기 상영회"
          className={inputClass}
        />
      </Field>
      <Field label="연도" htmlFor="year">
        <input
          id="year"
          name="year"
          type="number"
          required
          min={1990}
          max={2100}
          defaultValue={v.year}
          className={`${inputClass} sm:w-40`}
        />
      </Field>
      <Field
        label="기간"
        htmlFor="startsOn"
        hint="전시 페이지에 2026.11.09 – 11.15 처럼 보여요. 하루짜리면 시작일만, 비워 두면 연도만 보여요. (선택)"
      >
        <div className="flex flex-wrap items-center gap-3">
          <input
            id="startsOn"
            name="startsOn"
            type="date"
            aria-label="시작일"
            defaultValue={v.startsOn}
            className={`${inputClass} sm:w-48`}
          />
          <span aria-hidden="true" className="font-display text-[19px]">
            –
          </span>
          <input
            id="endsOn"
            name="endsOn"
            type="date"
            aria-label="종료일"
            defaultValue={v.endsOn}
            className={`${inputClass} sm:w-48`}
          />
        </div>
      </Field>
      <Field label="장소" htmlFor="place" hint="(선택)">
        <input
          id="place"
          name="place"
          maxLength={80}
          defaultValue={v.place}
          placeholder="학생회관 3층 소극장"
          className={inputClass}
        />
      </Field>
      <Field label="포스터" hint="세로 포스터 (608×816 비율 권장). (선택)">
        <ImageField
          name="posterUrl"
          defaultValue={v.posterUrl}
          aspect="aspect-[608/815.584]"
        />
      </Field>
      <Field
        label="소개"
        htmlFor="description"
        hint="전시 페이지의 포스터 아래에 보여요. (선택)"
      >
        <textarea
          id="description"
          name="description"
          rows={4}
          maxLength={1000}
          defaultValue={v.description}
          className={textareaClass}
        />
      </Field>

      <div className="flex items-center gap-3 border-t-[0.5px] border-black pt-6">
        <SubmitButton>{exhibition ? "저장" : "전시 만들기"}</SubmitButton>
        <Link href="/admin/exhibitions" className={secondaryButtonClass}>
          취소
        </Link>
      </div>
    </form>
  );
}
