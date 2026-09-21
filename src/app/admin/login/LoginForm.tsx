"use client";

import { useActionState } from "react";
import { FormError, Field, inputClass } from "@/components/admin/fields";
import SubmitButton from "@/components/admin/SubmitButton";
import { login } from "./actions";

export default function LoginForm() {
  const [state, action] = useActionState(login, undefined);

  return (
    <form action={action} className="mt-8 space-y-5">
      <FormError message={state?.error} />
      <Field label="비밀번호" htmlFor="password">
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </Field>
      <SubmitButton>로그인</SubmitButton>
    </form>
  );
}
