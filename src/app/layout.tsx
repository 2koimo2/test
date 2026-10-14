import type { Metadata } from "next";
import { Geist_Mono, Noto_Sans_KR } from "next/font/google";
import localFont from "next/font/local";
import { getSiteSettings } from "@/lib/data";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 천안어린이꿈누리터 모두체: 메인 페이지 제목과 작품 정보에 씁니다.
const cachildren = localFont({
  src: "./fonts/cachildren-modu.otf",
  variable: "--font-cachildren",
  display: "swap",
});

// Doctor Azul: 영문·숫자 전용 서체. 한글 글리프가 없어 한글은 모두체로 이어집니다.
const doctorAzul = localFont({
  src: "./fonts/doctoraz.ttf",
  variable: "--font-doctor-azul",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF" }],
});

export async function generateMetadata(): Promise<Metadata> {
  const { name, description } = await getSiteSettings();
  return {
    title: {
      default: `${name} — 영상 동아리`,
      template: `%s | ${name}`,
    },
    description,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${notoSansKr.variable} ${geistMono.variable} ${cachildren.variable} ${doctorAzul.variable} h-full antialiased`}
    >
      <head>
        {/* Pretendard (작품 설명 본문) — 쓰는 글자만 내려받는 dynamic subset */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
          crossOrigin="anonymous"
        />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
