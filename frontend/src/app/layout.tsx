import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import GlobalHeader from "@/components/GlobalHeader";
import { MSWProvider } from "@/components/MSWProvider";
import { AuthProvider } from "@/contexts/AuthContext";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: "cocalendar",
  description: "관심 채널을 구독하면 일정이 내 캘린더에 자동 통합되는 앱",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${inter.className} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <MSWProvider>
          <AuthProvider>
            <GlobalHeader />
            <main className="flex-1">{children}</main>
          </AuthProvider>
        </MSWProvider>
      </body>
    </html>
  );
}
