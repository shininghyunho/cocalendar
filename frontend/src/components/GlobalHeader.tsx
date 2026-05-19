import Link from "next/link";

export default function GlobalHeader() {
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
      <Link
        href="/login"
        className="text-sm px-4 py-2 rounded-full border border-gray-300 hover:bg-gray-50"
      >
        로그인
      </Link>
    </header>
  );
}
