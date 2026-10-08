"use client";

import { useFormStatus } from "react-dom";
import { primaryButtonClass } from "./fields";

export default function SubmitButton({
  children,
}: {
  children: React.ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={primaryButtonClass}>
      {pending ? "저장 중…" : children}
    </button>
  );
}
