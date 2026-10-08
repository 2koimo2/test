// 사용법
//   npm run db:setup           테이블만 만든다 (이미 있으면 건너뜀)
//   npm run db:seed            테이블이 비어 있을 때만 예시(더미) 데이터를 채운다
//
// 마이그레이션은 풀링되지 않은 직접 연결(DATABASE_URL_UNPOOLED)로 실행합니다.
import pg from "pg";

const connectionString = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL_UNPOOLED(또는 DATABASE_URL)가 없습니다. .env.local을 확인하세요.");
  process.exit(1);
}

const seed = process.argv.includes("--seed");
const client = new pg.Client({
  connectionString: connectionString.replace("sslmode=require", "sslmode=verify-full"),
});
await client.connect();

const schema = [
  `CREATE TABLE IF NOT EXISTS exhibitions (
     id serial PRIMARY KEY,
     title text NOT NULL,
     year int NOT NULL,
     description text NOT NULL DEFAULT '',
     created_at timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS works (
     id serial PRIMARY KEY,
     title text NOT NULL,
     year int NOT NULL,
     category text NOT NULL,
     duration text,
     summary text NOT NULL DEFAULT '',
     description text NOT NULL DEFAULT '',
     video_url text,
     thumbnail_url text,
     exhibition_id int REFERENCES exhibitions(id) ON DELETE SET NULL,
     featured boolean NOT NULL DEFAULT false,
     credits jsonb NOT NULL DEFAULT '[]',
     created_at timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS members (
     id serial PRIMARY KEY,
     name text NOT NULL,
     generation int NOT NULL,
     role text NOT NULL DEFAULT '',
     bio text NOT NULL DEFAULT '',
     photo_url text,
     status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'alumni')),
     created_at timestamptz NOT NULL DEFAULT now()
   )`,
  // 동아리 이름·슬로건·연락처. 행은 항상 id = 1 하나만 씁니다.
  `CREATE TABLE IF NOT EXISTS site_settings (
     id int PRIMARY KEY CHECK (id = 1),
     club_name text NOT NULL,
     club_name_ko text NOT NULL,
     tagline text NOT NULL,
     description text NOT NULL DEFAULT '',
     founded int NOT NULL,
     email text NOT NULL DEFAULT '',
     instagram text NOT NULL DEFAULT ''
   )`,
  `CREATE TABLE IF NOT EXISTS login_attempts (
     ip text PRIMARY KEY,
     attempts int NOT NULL DEFAULT 0,
     window_start timestamptz NOT NULL DEFAULT now()
   )`,
  // 어드민 설정에서 바꾼 관리자 비밀번호(scrypt 해시). 행이 없으면 ADMIN_PASSWORD 환경변수를 씁니다.
  // changed_at(ms)보다 먼저 만든 로그인 세션은 모두 무효가 됩니다.
  `CREATE TABLE IF NOT EXISTS admin_auth (
     id int PRIMARY KEY CHECK (id = 1),
     password_hash text NOT NULL,
     changed_at bigint NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS works_exhibition_idx ON works (exhibition_id)`,
  // 전시 페이지(포스터 · 장소 · 날짜)용 열. 이미 있으면 건너뜁니다.
  `ALTER TABLE exhibitions ADD COLUMN IF NOT EXISTS place text NOT NULL DEFAULT ''`,
  `ALTER TABLE exhibitions ADD COLUMN IF NOT EXISTS held_on date`, // 전시 시작일
  `ALTER TABLE exhibitions ADD COLUMN IF NOT EXISTS ends_on date`, // 전시 종료일
  `ALTER TABLE exhibitions ADD COLUMN IF NOT EXISTS poster_url text`,
  // 멤버 페이지의 학년(grade). 비워 둘 수 있어요.
  `ALTER TABLE members ADD COLUMN IF NOT EXISTS grade int CHECK (grade BETWEEN 1 AND 6)`,
  // 멤버 상세의 SNS (예: @adlib_video)
  `ALTER TABLE members ADD COLUMN IF NOT EXISTS sns text NOT NULL DEFAULT ''`,
  // 어드민에서 기수 입력을 뺐어요. 기존 값은 남기고 새 멤버는 비워 둡니다.
  `ALTER TABLE members ALTER COLUMN generation DROP NOT NULL`,
];

for (const statement of schema) await client.query(statement);
console.log("✓ 테이블 준비 완료");

if (seed) {
  const count = async (table) =>
    (await client.query(`SELECT COUNT(*)::int AS n FROM ${table}`)).rows[0].n;

  if ((await count("members")) + (await count("works")) + (await count("exhibitions")) > 0) {
    console.log("• 이미 데이터가 있어서 예시 데이터는 넣지 않았어요.");
  } else {
    // 예시 멤버 (더미)
    const members = [
      ["김서연", 10, "회장 · 연출", "느리게 흐르는 장면을 좋아합니다. 이야기보다 분위기를 먼저 떠올려요."],
      ["이도윤", 10, "촬영감독", "자연광과 핸드헬드를 고집합니다. 렌즈는 늘 두 개만 들고 다녀요."],
      ["박지우", 11, "편집", "컷 사이의 침묵을 다듬습니다. 리듬이 맞는 순간을 기다려요."],
      ["최하준", 11, "각본 · 연출", "짧은 대사와 긴 여운을 씁니다. 메모장에 아이디어가 백 개쯤 있어요."],
      ["정민서", 12, "사운드 · 음악", "현장의 소리를 모아 장면에 입힙니다. 좋은 영상은 귀로 먼저 기억돼요."],
      ["강예린", 12, "미술 · 소품", "작은 소품 하나로 인물의 방을 만듭니다. 벼룩시장이 아지트예요."],
      ["조현우", 13, "조명 · 촬영", "빛의 방향으로 감정을 만듭니다. 해 질 녘 30분을 가장 좋아해요."],
      ["윤지아", 13, "제작 · 다큐", "사람을 오래 지켜보는 다큐를 만듭니다. 인터뷰 전에 먼저 밥을 먹어요."],
    ];
    for (const [name, generation, role, bio] of members) {
      await client.query(
        "INSERT INTO members (name, generation, role, bio) VALUES ($1, $2, $3, $4)",
        [name, generation, role, bio],
      );
    }

    // 예시 전시 (더미)
    const exhibitionIds = {};
    for (const [key, title, year, description] of [
      ["2025", "2025 정기 상영회", 2025, "한 해 동안 만든 작품들을 관객과 함께 본 정기 상영회."],
      ["2024", "2024 정기 상영회", 2024, "재개발을 앞둔 동네와 빈 방의 이야기를 담은 작품들을 상영했어요."],
    ]) {
      const { rows } = await client.query(
        "INSERT INTO exhibitions (title, year, description) VALUES ($1, $2, $3) RETURNING id",
        [title, year, description],
      );
      exhibitionIds[key] = rows[0].id;
    }

    // 예시 작품 (더미) — 영상 링크는 비워 두었어요. 어드민에서 YouTube/Vimeo 링크를 넣으면 재생됩니다.
    const works = [
      ["막차", 2025, "단편영화", "14:20", "마지막 버스를 기다리는 두 사람의 짧은 밤.",
        "종점으로 가는 마지막 버스를 기다리는 정류장. 우연히 마주친 두 사람이 나누는 어색하고 다정한 대화를 롱테이크로 담았습니다.",
        "2025", true, [["연출", "김서연"], ["각본", "최하준"], ["촬영", "이도윤"], ["편집", "박지우"]]],
      ["잔광", 2025, "뮤직비디오", "03:48", "해가 지고 남은 빛을 따라가는 뮤직비디오.",
        "인디 밴드의 신곡에 맞춰 해 질 녘 30분 동안 촬영했습니다. 실제 자연광만으로 색을 만들었어요.",
        "2025", true, [["연출", "김서연"], ["조명 · 촬영", "조현우"], ["편집", "박지우"], ["사운드", "정민서"]]],
      ["골목의 가게들", 2024, "다큐멘터리", "22:05", "재개발을 앞둔 동네 가게 여섯 곳의 기록.",
        "학교 앞 오래된 골목이 사라지기 전, 여섯 가게의 주인들을 찾아 하루씩 머물며 촬영한 다큐멘터리입니다.",
        "2024", true, [["연출 · 제작", "윤지아"], ["촬영", "이도윤"], ["편집", "박지우"], ["사운드", "정민서"]]],
      ["203호", 2024, "단편영화", "09:12", "이사 가는 날, 방 안에 남은 물건들의 이야기.",
        "빈 방에 남겨진 물건들을 통해 그곳에 살던 사람의 시간을 되짚는 미니멀 단편. 대사 없이 소리와 소품으로 이야기합니다.",
        "2024", true, [["연출", "최하준"], ["미술", "강예린"], ["촬영", "조현우"], ["사운드", "정민서"]]],
      ["축제 하이라이트 2024", 2024, "홍보영상", "02:30", "사흘간의 캠퍼스 축제를 2분 30초로.",
        "학생회 의뢰로 제작한 축제 하이라이트 영상. 세 대의 카메라로 사흘 동안 현장을 돌며 촬영했습니다.",
        null, false, [["제작", "윤지아"], ["촬영", "이도윤"], ["촬영", "조현우"], ["편집", "박지우"]]],
      ["비의 소리", 2023, "단편영화", "07:40", "장마철, 우산 하나로 이어진 두 학생.",
        "동아리 첫 합평회에서 나온 아이디어로 시작한 작품. 비 오는 날의 소리를 채집해 사운드 중심으로 완성했습니다.",
        null, false, [["연출", "김서연"], ["각본", "최하준"], ["사운드", "정민서"], ["편집", "박지우"]]],
    ];
    for (const [title, year, category, duration, summary, description, ex, featured, credits] of works) {
      await client.query(
        `INSERT INTO works (title, year, category, duration, summary, description, exhibition_id, featured, credits)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          title, year, category, duration, summary, description,
          ex ? exhibitionIds[ex] : null,
          featured,
          JSON.stringify(credits.map(([role, name]) => ({ role, name }))),
        ],
      );
    }
    console.log("✓ 예시 데이터를 넣었어요 (멤버 8, 전시 2, 작품 6)");
  }
}

await client.end();
