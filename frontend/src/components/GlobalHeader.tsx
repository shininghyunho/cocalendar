"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function GlobalHeader() {
  const { user, isGuest, refresh } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/auth/logout", { method: "POST" });
    refresh();
    router.push("/");
  };

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
      <div className="flex items-center gap-6">
        <Link href="/" className="text-lg font-semibold">
          cocalendar
        </Link>
        <Link href="/explore" className="text-sm text-gray-600 hover:text-gray-900">
          탐색
        </Link>
      </div>
      {isGuest ? (
        <Link
          href="/login"
          className="text-sm px-4 py-2 rounded-full border border-gray-300 hover:bg-gray-50"
        >
          로그인
        </Link>
      ) : (
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-700">{user?.nickname}</span>
          <button
            onClick={handleLogout}
            className="text-sm px-4 py-2 rounded-full border border-gray-300 hover:bg-gray-50"
          >
            로그아웃
          </button>
        </div>
      )}
    </header>
  );
}
