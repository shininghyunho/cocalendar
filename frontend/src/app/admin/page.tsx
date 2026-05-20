"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFetch } from "@/hooks/useFetch";
import { useAuth } from "@/contexts/AuthContext";
import { Spinner } from "@/components/common/Spinner";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { EventFormModal } from "@/components/channels/EventFormModal";

type Channel = { id: number; name: string; color: string };

export default function AdminPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [selectedChannelId, setSelectedChannelId] = useState<number | null>(null);

  useEffect(() => {
    if (!isLoading && user?.role !== "ADMIN") router.replace("/");
  }, [user, isLoading, router]);

  const { data: channels, isLoading: chLoading, error: chError } = useFetch<Channel[]>("/channels");

  if (isLoading || !user) return null;

  return (
    <div className="p-6 flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Admin 대시보드</h1>
      {chLoading ? (
        <Spinner />
      ) : chError ? (
        <ErrorMessage message={chError} />
      ) : (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 pr-4 font-medium">채널</th>
              <th className="text-right py-2 font-medium">관리</th>
            </tr>
          </thead>
          <tbody>
            {(channels ?? []).map((ch) => (
              <tr key={ch.id} className="border-b border-gray-100">
                <td className="py-2 pr-4">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: ch.color }}
                    />
                    {ch.name}
                  </div>
                </td>
                <td className="py-2 text-right">
                  <button
                    onClick={() => setSelectedChannelId(ch.id)}
                    className="text-xs px-3 py-1 border border-gray-300 rounded hover:bg-gray-50"
                  >
                    일정 추가
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {selectedChannelId !== null && (
        <EventFormModal
          channelId={selectedChannelId}
          editingEvent={null}
          onSuccess={() => setSelectedChannelId(null)}
          onClose={() => setSelectedChannelId(null)}
        />
      )}
    </div>
  );
}
