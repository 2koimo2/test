import type { Credit } from "./types";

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

// "역할: 이름" 한 줄에 하나씩. 멤버가 바뀌거나 외부 참여자가 있어도 기록이 그대로 남도록 이름을 글자로 저장합니다.
export function parseCredits(input: string): Credit[] | string {
  const lines = input
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length > 20) return "크레딧은 최대 20줄까지 적을 수 있어요.";

  const credits: Credit[] = [];
  for (const line of lines) {
    const match = line.match(/^([^:：]+)[:：]\s*(.+)$/);
    if (!match) return `크레딧은 "역할: 이름" 형식으로 적어 주세요. (${line})`;
    const role = match[1].trim();
    const name = match[2].trim();
    if (role.length > 20 || name.length > 30) {
      return `역할은 20자, 이름은 30자 이내로 적어 주세요. (${line})`;
    }
    credits.push({ role, name });
  }
  return credits;
}

export function creditsToText(credits: Credit[]) {
  return credits.map((credit) => `${credit.role}: ${credit.name}`).join("\n");
}
