"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveExhibition } from "@/app/admin/actions";
import type { Exhibition } from "@/lib/types";
import { Field, FormError, inputClass, secondaryButtonClass } from "./fields";
import SubmitButton from "./SubmitButton";

export default function ExhibitionForm({ exhibition }: { exhibition?: Exhibition }) {
  const [state, action] = useActionState(saveExhibition, undefined);
  const v =
    state?.values ?? {
      title: exhibition?.title ?? "",
      year: String(exhibition?.year ?? new Date().getFullYear()),
      description: exhibition?.description ?? "",
    };

  return (
    <form action={action} className="max-w-2xl space-y-6">
      {exhibition ? <input type="hidden" name="id" value={exhibition.id} /> : null}
      <FormError message={state?.error} />

      <Field label="전시 이름" htmlFor="title">
        <input id="title" name="title" required maxLength={80} defaultValue={v.title} placeholder="2025 정기 상영회" className={inputClass} />
      </Field>
      <Field label="연도" htmlFor="year">
        <input id="year" name="year" type="number" required min={1990} max={2100} defaultValue={v.year} className={`${inputClass} sm:w-40`} />
      </Field>
      <Field label="소개" htmlFor="description" hint="작품 목록에서 전시 이름 아래에 보여요. (선택)">
        <textarea id="description" name="description" rows={4} maxLength={1000} defaultValue={v.description} className={inputClass} />
      </Field>

      <div className="flex items-center gap-3 border-t border-line pt-6">
        <SubmitButton>{exhibition ? "저장" : "전시 만들기"}</SubmitButton>
        <Link href="/admin/exhibitions" className={secondaryButtonClass}>취소</Link>
      </div>
    </form>
  );
}
