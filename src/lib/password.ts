import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { query } from "./db";

// 관리자 비밀번호. 어드민 설정에서 바꾸면 DB(admin_auth)에 scrypt 해시로 저장되고,
// 아직 한 번도 바꾸지 않았으면 ADMIN_PASSWORD 환경변수를 그대로 씁니다.

const KEY_LENGTH = 64;

function scryptAsync(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

// "scrypt$소금(hex)$해시(hex)" 형태로 저장합니다.
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

async function matchesHash(password: string, stored: string) {
  const [scheme, saltHex, keyHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const key = await scryptAsync(password, Buffer.from(saltHex, "hex"));
  return key.length === expected.length && timingSafeEqual(key, expected);
}

function sha256(value: string) {
  return createHash("sha256").update(value).digest();
}

type AdminAuthRow = { password_hash: string; changed_at: string };

// 요청 하나 안에서는 한 번만 읽습니다.
export const getAdminAuth = cache(async () => {
  const [row] = await query<AdminAuthRow>(
    "SELECT password_hash, changed_at FROM admin_auth WHERE id = 1",
  );
  return row
    ? { passwordHash: row.password_hash, changedAt: Number(row.changed_at) }
    : null;
});

// 비밀번호가 설정돼 있는지 (DB 또는 환경변수)
export async function hasAdminPassword() {
  return Boolean((await getAdminAuth()) || process.env.ADMIN_PASSWORD);
}

export async function checkAdminPassword(input: unknown) {
  if (typeof input !== "string" || input === "") return false;
  const auth = await getAdminAuth();
  if (auth) return matchesHash(input, auth.passwordHash);
  const envPassword = process.env.ADMIN_PASSWORD;
  // 해시한 뒤 상수 시간으로 비교합니다.
  return Boolean(envPassword) && timingSafeEqual(sha256(input), sha256(envPassword!));
}

// 새 비밀번호를 저장하고, 바꾼 시각(ms)을 돌려줍니다.
export async function setAdminPassword(password: string) {
  const passwordHash = await hashPassword(password);
  const changedAt = Date.now();
  await query(
    `INSERT INTO admin_auth (id, password_hash, changed_at) VALUES (1, $1, $2)
     ON CONFLICT (id) DO UPDATE SET password_hash = $1, changed_at = $2`,
    [passwordHash, changedAt],
  );
  return changedAt;
}
