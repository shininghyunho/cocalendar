"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function ChannelNewPage() {
  const { isGuest, isLoading } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", description: "", color: "#3B82F6" });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isGuest) router.replace("/login");
  }, [isGuest, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      setError(`오류: HTTP ${res.status}`);
      return;
    }
    const created = (await res.json()) as { id: number };
    router.push(`/channels/${created.id}`);
  };

  if (isLoading || isGuest) return null;

  return (
    <div className="p-6 max-w-md mx-auto flex flex-col gap-6">
      <h1 className="text-xl font-semibold">채널 만들기</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          required
          placeholder="채널 이름"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
        />
        <textarea
          placeholder="설명 (선택)"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none"
          rows={3}
        />
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-600">채널 색상</label>
          <input
            type="color"
            value={form.color}
            onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
            className="w-8 h-8 rounded cursor-pointer"
          />
        </div>
        {error && <p className="text-xs text-red-500">{error}</p>}
        <button
          type="submit"
          className="py-2 bg-gray-900 text-white rounded-lg text-sm hover:bg-gray-700"
        >
          채널 만들기
        </button>
      </form>
    </div>
  );
}
