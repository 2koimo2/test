"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveMember } from "@/app/admin/actions";
import type { Member } from "@/lib/types";
import {
  Field,
  FormError,
  inputClass,
  textareaClass,
  secondaryButtonClass,
} from "./fields";
import ImageField from "./ImageField";
import SubmitButton from "./SubmitButton";

export default function MemberForm({ member }: { member?: Member }) {
  const [state, action] = useActionState(saveMember, undefined);
  const v = state?.values ?? {
    name: member?.name ?? "",
    grade: member?.grade ? String(member.grade) : "",
    sns: member?.sns ?? "",
    role: member?.role ?? "",
    status: member?.status ?? "active",
    photoUrl: member?.photoUrl ?? "",
    bio: member?.bio ?? "",
  };

  return (
    <form action={action} className="max-w-2xl space-y-6">
      {member ? <input type="hidden" name="id" value={member.id} /> : null}
      <FormError message={state?.error} />

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="이름" htmlFor="name">
          <input
            id="name"
            name="name"
            required
            maxLength={30}
            defaultValue={v.name}
            className={inputClass}
          />
        </Field>
        <Field
          label="학년"
          htmlFor="grade"
          hint="멤버 페이지에 3학년 처럼 보여요. (선택)"
        >
          <input
            id="grade"
            name="grade"
            type="number"
            min={1}
            max={6}
            defaultValue={v.grade}
            placeholder="3"
            className={inputClass}
          />
        </Field>
      </div>

      <Field
        label="SNS"
        htmlFor="sns"
        hint="멤버 상세에 보여요. @로 시작하면 인스타그램으로 연결돼요. (선택)"
      >
        <input
          id="sns"
          name="sns"
          maxLength={60}
          defaultValue={v.sns}
          placeholder="@adlib_video"
          className={inputClass}
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="역할" htmlFor="role" hint="예: 회장 · 연출, 촬영감독">
          <input
            id="role"
            name="role"
            maxLength={40}
            defaultValue={v.role}
            className={inputClass}
          />
        </Field>
        <Field
          label="활동 상태"
          htmlFor="status"
          hint="졸업·활동 종료 멤버는 '활동 종료'로 바꾸면 '함께했던 멤버'로 옮겨져요. 지우지 않아도 돼요."
        >
          <select
            id="status"
            name="status"
            defaultValue={v.status}
            className={inputClass}
          >
            <option value="active">활동 중</option>
            <option value="alumni">활동 종료</option>
          </select>
        </Field>
      </div>

      <Field label="프로필 사진" hint="세로로 긴 사진(4:5)이 가장 잘 어울려요.">
        <ImageField
          name="photoUrl"
          defaultValue={v.photoUrl}
          aspect="aspect-[4/5]"
        />
      </Field>

      <Field label="소개" htmlFor="bio" hint="300자 이내 (선택)">
        <textarea
          id="bio"
          name="bio"
          rows={4}
          maxLength={300}
          defaultValue={v.bio}
          className={textareaClass}
        />
      </Field>

      <div className="flex items-center gap-3 border-t-[0.5px] border-black pt-6">
        <SubmitButton>{member ? "저장" : "멤버 추가"}</SubmitButton>
        <Link href="/admin/members" className={secondaryButtonClass}>
          취소
        </Link>
      </div>
    </form>
  );
}
