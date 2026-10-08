"use client";

import { textButtonClass } from "./fields";

// 삭제 폼 안에서 쓰는 버튼. 확인창에서 취소하면 제출을 막습니다.
export default function DeleteButton({ message }: { message: string }) {
  return (
    <button
      type="submit"
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
      className={`${textButtonClass} hover:text-accent-ink hover:opacity-100`}
    >
      삭제
    </button>
  );
}
