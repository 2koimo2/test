// 저장 실패 시 화면에 되돌려 줄 상태. values는 입력했던 값을 그대로 다시 채우는 데 씁니다.
export type FormState =
  | { error?: string; message?: string; values?: Record<string, string> }
  | undefined;

export function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function snapshot(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((key) => [key, text(formData, key)]));
}

export function parseInteger(value: string, min: number, max: number) {
  if (!/^\d+$/.test(value)) return null;
  const n = Number(value);
  return n >= min && n <= max ? n : null;
}
