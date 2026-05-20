"use client";
import { useState } from "react";

type EditingEvent = {
  id: number;
  title: string;
  startTime: string;
  endTime: string;
  description: string | null;
};

type Props = {
  channelId: number;
  editingEvent?: EditingEvent | null;
  onSuccess: () => void;
  onClose: () => void;
};

type Form = { title: string; startTime: string; endTime: string; description: string };

export function EventFormModal({ channelId, editingEvent, onSuccess, onClose }: Props) {
  const [form, setForm] = useState<Form>(() => ({
    title: editingEvent?.title ?? "",
    startTime: editingEvent ? editingEvent.startTime.slice(0, 16) : "",
    endTime: editingEvent ? editingEvent.endTime.slice(0, 16) : "",
    description: editingEvent?.description ?? "",
  }));
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const url = editingEvent
      ? `/channels/${channelId}/events/${editingEvent.id}`
      : `/channels/${channelId}/events`;
    const method = editingEvent ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        startTime: new Date(form.startTime).toISOString(),
        endTime: new Date(form.endTime).toISOString(),
        description: form.description || null,
      }),
    });
    if (!res.ok) {
      setError(`오류: HTTP ${res.status}`);
      return;
    }
    onSuccess();
  };

  return (
    <div
      role="dialog"
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
        <h2 className="text-base font-semibold mb-4">{editingEvent ? "일정 수정" : "일정 추가"}</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            required
            placeholder="제목"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            required
            type="datetime-local"
            value={form.startTime}
            onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            required
            type="datetime-local"
            value={form.endTime}
            onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
          />
          <textarea
            placeholder="설명 (선택)"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none"
            rows={2}
          />
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="text-sm px-4 py-2 border border-gray-300 rounded-lg"
            >
              취소
            </button>
            <button
              type="submit"
              className="text-sm px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-700"
            >
              저장
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
