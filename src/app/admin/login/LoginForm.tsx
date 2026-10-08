"use client";

import { useActionState } from "react";
import { FormError, Field } from "@/components/admin/fields";
import PasswordInput from "@/components/admin/PasswordInput";
import SubmitButton from "@/components/admin/SubmitButton";
import { login } from "./actions";

export default function LoginForm() {
  const [state, action] = useActionState(login, undefined);

  return (
    <form action={action} className="mt-8 space-y-5">
      <FormError message={state?.error} />
      <Field label="비밀번호" htmlFor="password">
        <PasswordInput
          id="password"
          name="password"
          required
          autoComplete="current-password"
        />
      </Field>
      <SubmitButton>로그인</SubmitButton>
    </form>
  );
}
