// 관리자 세션: "만료시각.서명" 형태의 쿠키. 서명은 SESSION_SECRET으로 만든 HMAC-SHA256.
// Web Crypto만 써서 proxy(요청 가로채기)와 서버 코드 양쪽에서 같이 씁니다.
export const SESSION_COOKIE = "admin_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const encoder = new TextEncoder();

function importKey(secret: string, usages: KeyUsage[]) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    usages,
  );
}

function toHex(buffer: ArrayBuffer) {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex: string) {
  if (!/^(?:[\da-f]{2})+$/i.test(hex)) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export async function createSessionToken(secret: string) {
  const expires = String(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
  const key = await importKey(secret, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(expires));
  return `${expires}.${toHex(signature)}`;
}

// 세션을 만든 시각(ms). 비밀번호를 바꾸기 전에 만든 세션을 걸러 내는 데 씁니다.
export function sessionIssuedAt(token: string) {
  return Number(token.split(".")[0]) - SESSION_MAX_AGE_SECONDS * 1000;
}

export async function verifySessionToken(
  token: string | undefined,
  secret: string | undefined,
) {
  if (!token || !secret) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature || !/^\d+$/.test(expires)) return false;
  if (Number(expires) < Date.now()) return false;
  const signatureBytes = fromHex(signature);
  if (!signatureBytes) return false;
  const key = await importKey(secret, ["verify"]);
  // verify()는 상수 시간 비교라 타이밍 공격에 안전합니다.
  return crypto.subtle.verify("HMAC", key, signatureBytes, encoder.encode(expires));
}
