"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const { isGuest, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isGuest) router.replace("/");
  }, [isGuest, isLoading, router]);

  return (
    <div className="flex items-center justify-center min-h-full p-6">
      <div className="w-full max-w-sm space-y-4">
        <h1 className="text-xl font-semibold">로그인</h1>
        <a
          href="/auth/google"
          className="flex items-center justify-center w-full py-2.5 px-4 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
        >
          Google로 로그인
        </a>
        <a
          href="/auth/kakao"
          className="flex items-center justify-center w-full py-2.5 px-4 bg-yellow-300 rounded-lg text-sm hover:bg-yellow-400"
        >
          카카오로 로그인
        </a>
      </div>
    </div>
  );
}
