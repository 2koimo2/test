"use client";

import { useActionState } from "react";
import { saveSettings } from "@/app/admin/actions";
import type { SiteSettings } from "@/lib/types";
import { Field, FormError, inputClass, textareaClass } from "./fields";
import SubmitButton from "./SubmitButton";

export default function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, action] = useActionState(saveSettings, undefined);
  const v = state?.values ?? {
    name: settings.name,
    nameKo: settings.nameKo,
    tagline: settings.tagline,
    description: settings.description,
    founded: String(settings.founded),
    email: settings.email,
    instagram: settings.instagram,
  };

  return (
    <form action={action} className="max-w-2xl space-y-6">
      <FormError message={state?.error} />
      {state?.message ? (
        <p
          role="status"
          className="rounded-[4px] border-[0.5px] border-black px-4 py-3 text-sm"
        >
          <span
            aria-hidden="true"
            className="mr-2 inline-block size-1.5 rounded-full bg-accent align-middle"
          />
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          label="동아리 이름"
          htmlFor="nameKo"
          hint="푸터 등에 쓰여요. 예: 프레임"
        >
          <input
            id="nameKo"
            name="nameKo"
            required
            maxLength={20}
            defaultValue={v.nameKo}
            className={inputClass}
          />
        </Field>
        <Field
          label="영문 이름 (로고 글자)"
          htmlFor="name"
          hint="상단 로고 옆과 브라우저 탭 제목에 쓰여요. 예: FRAME"
        >
          <input
            id="name"
            name="name"
            required
            maxLength={20}
            defaultValue={v.name}
            className={inputClass}
          />
        </Field>
      </div>

      <Field
        label="슬로건"
        htmlFor="tagline"
        hint="홈 화면 맨 위에 크게 보여요. 줄바꿈으로 최대 3줄까지 나눌 수 있고, 마침표(.)로 끝나면 마침표가 주황색으로 강조돼요."
      >
        <textarea
          id="tagline"
          name="tagline"
          rows={3}
          required
          maxLength={60}
          defaultValue={v.tagline}
          className={textareaClass}
        />
      </Field>

      <Field
        label="소개 문구"
        htmlFor="description"
        hint="슬로건 아래와 검색 결과에 보이는 설명 (300자 이내)"
      >
        <textarea
          id="description"
          name="description"
          rows={4}
          maxLength={300}
          defaultValue={v.description}
          className={textareaClass}
        />
      </Field>

      <Field label="창립 연도" htmlFor="founded">
        <input
          id="founded"
          name="founded"
          type="number"
          required
          min={1900}
          max={2100}
          defaultValue={v.founded}
          className={`${inputClass} sm:w-40`}
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          label="문의 이메일"
          htmlFor="email"
          hint="비우면 상단의 '문의' 버튼이 숨겨져요."
        >
          <input
            id="email"
            name="email"
            type="email"
            maxLength={100}
            defaultValue={v.email}
            className={inputClass}
          />
        </Field>
        <Field
          label="인스타그램"
          htmlFor="instagram"
          hint="예: @frame.club (선택)"
        >
          <input
            id="instagram"
            name="instagram"
            maxLength={31}
            defaultValue={v.instagram}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="border-t-[0.5px] border-black pt-6">
        <SubmitButton>저장</SubmitButton>
      </div>
    </form>
  );
}
