import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "사주풀이",
  description: "생년월일시로 보는 사주팔자 풀이",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
