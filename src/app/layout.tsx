import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "영수증 스캐너 | AI OCR",
  description: "AI가 영수증을 자동으로 분석하여 업체명, 날짜, 금액 등을 추출합니다",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
