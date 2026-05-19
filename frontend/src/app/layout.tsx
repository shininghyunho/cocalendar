import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import GlobalHeader from "@/components/GlobalHeader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "cocalendar",
  description: "관심 채널을 구독하면 일정이 내 캘린더에 자동 통합되는 앱",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <GlobalHeader />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
