"use client";

import { inputClass } from "./fields";

// 관리자 비밀번호 칸: 영문과 숫자만 들어가게 하고, 그 밖의 글자(한글·공백·기호)는 입력하는 즉시 지웁니다.
export default function PasswordInput(
  props: Omit<React.ComponentProps<"input">, "type" | "pattern" | "onInput">,
) {
  return (
    <input
      {...props}
      type="password"
      pattern="[A-Za-z0-9]+"
      title="영문과 숫자만 입력할 수 있어요."
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      onInput={(e) => {
        const input = e.currentTarget;
        const cleaned = input.value.replace(/[^A-Za-z0-9]/g, "");
        if (cleaned !== input.value) input.value = cleaned;
      }}
      className={props.className ?? inputClass}
    />
  );
}
