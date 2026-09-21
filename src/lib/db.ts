import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { Pool, type QueryResultRow } from "pg";

// dev 서버의 HMR로 모듈이 다시 로드돼도 풀이 늘어나지 않도록 globalThis에 보관합니다.
const globalForPool = globalThis as unknown as { __clubPool?: Pool };

// 빌드 시점에 환경변수가 없어도 import만으로는 죽지 않도록 첫 쿼리 때 생성합니다.
function getPool() {
  if (!globalForPool.__clubPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL 환경변수가 없습니다.");
    // pg 다음 메이저 버전에서 sslmode=require의 의미가 바뀌므로, 지금 동작(verify-full)을 명시해 둡니다.
    const pool = new Pool({
      connectionString: connectionString.replace("sslmode=require", "sslmode=verify-full"),
    });
    attachDatabasePool(pool);
    globalForPool.__clubPool = pool;
  }
  return globalForPool.__clubPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
) {
  const result = await getPool().query<T>(text, params);
  return result.rows;
}
