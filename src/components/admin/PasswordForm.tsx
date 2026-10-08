"use client";

import { useActionState, useEffect, useRef } from "react";
import { changePassword } from "@/app/admin/actions";
import { Field, FormError } from "./fields";
import PasswordInput from "./PasswordInput";
import SubmitButton from "./SubmitButton";

// 관리자 공용 비밀번호 바꾸기
export default function PasswordForm() {
  const [state, action] = useActionState(changePassword, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  // 바꾸고 나면 입력 칸을 비웁니다.
  useEffect(() => {
    if (state?.message) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="max-w-2xl space-y-6">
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

      <Field label="지금 비밀번호" htmlFor="currentPassword">
        <PasswordInput
          id="currentPassword"
          name="currentPassword"
          required
          autoComplete="current-password"
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="새 비밀번호" htmlFor="newPassword" hint="영문·숫자 8자 이상">
          <PasswordInput
            id="newPassword"
            name="newPassword"
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
          />
        </Field>
        <Field label="새 비밀번호 확인" htmlFor="confirmPassword" hint="한 번 더 입력">
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
          />
        </Field>
      </div>

      <div className="border-t border-line pt-6">
        <SubmitButton>비밀번호 바꾸기</SubmitButton>
      </div>
    </form>
  );
}
