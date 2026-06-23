import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "한글로(Hangeullo) — 외국인 한국어 학습자 오류교정·문화맥락 AI 튜터",
  description:
    "국립국어원 학습자 오류 말뭉치를 정답신호로, 세종학당 교재 어휘를 진도 화이트리스트로 삼아 학습자가 쓴 한국어를 '지금 배우는 진도에 맞춰' 교정하는 AI 튜터. 제4회 문화체육관광 AI·데이터 활용 공모전.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className="h-full">
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
